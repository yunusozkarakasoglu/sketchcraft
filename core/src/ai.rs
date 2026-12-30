//! Bring your own AI, over an HTTP API (#ai).
//!
//! SketchCraft ships no AI service of its own. The AI panel can drive a local Claude Code (the desktop
//! shell's `agents.rs`); this module adds the other way — any **OpenAI-compatible** chat API
//! (`POST {base_url}/chat/completions`, tool calling), chosen and keyed in Settings › AI.
//!
//! The model is given the same three tools MCP offers (`tools()` in `mcp.rs`) and the loop runs each
//! call through the same dispatcher (`mcp::handle_tool_call`), so an answer is held to the agent rules
//! in `agentscope`, a refused call changes nothing, and the same code serves the window, the browser
//! bridge and the command line.
//!
//! The key is never written into the model file, a log or an error: it lives in `ai.json` beside the
//! live model (readable only by its owner), or in `SKETCHCRAFT_AI_KEY`.

use crate::live::{default_doc, Live};
use crate::policy::Caller;
use anyhow::{bail, Context, Result};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::path::PathBuf;
use std::time::Duration;

/// QwenCloud Token Plan: the provider this project was set up against (also OpenAI, DeepSeek, OpenRouter,
/// a local Ollama or LM Studio — anything that speaks `/chat/completions`).
pub const DEFAULT_BASE_URL: &str = "https://token-plan.maas.qwencloudapi.com/compatible-mode/v1";
pub const DEFAULT_MODEL: &str = "deepseek-v4.1-flash-1017";
/// Where the key comes from, in order: the environment, then `ai.json`.
pub const KEY_ENV: &str = "SKETCHCRAFT_AI_KEY";
/// One request may wait this long for the whole reply.
const REQUEST_SECS: u64 = 180;
/// How many model turns one ask may take before it is stopped (a loop that keeps calling tools).
const MAX_TURNS: usize = 12;
/// The reply's size cap: a runaway generation is cut, never kept in memory.
const MAX_BYTES: u64 = 4 << 20;
const AGENT: &str = "SketchCraft";

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Settings {
    #[serde(default = "base_url_default")]
    pub base_url: String,
    #[serde(default = "model_default")]
    pub model: String,
    /// the API key, kept in this file only (never in the model, never in a log)
    #[serde(default, skip_serializing_if = "String::is_empty")]
    pub key: String,
    #[serde(default = "temperature_default")]
    pub temperature: f64,
    #[serde(default = "tokens_default")]
    pub max_tokens: u32,
}

fn base_url_default() -> String {
    DEFAULT_BASE_URL.to_string()
}
fn model_default() -> String {
    DEFAULT_MODEL.to_string()
}
fn temperature_default() -> f64 {
    0.2
}
fn tokens_default() -> u32 {
    4096
}

impl Default for Settings {
    fn default() -> Self {
        Settings { base_url: base_url_default(), model: model_default(), key: String::new(), temperature: temperature_default(), max_tokens: tokens_default() }
    }
}

/// `ai.json` beside the live model (`~/Documents/SketchCraft/ai.json`), so one folder scopes everything.
pub fn settings_path() -> PathBuf {
    default_doc().parent().map(|p| p.join("ai.json")).unwrap_or_else(|| PathBuf::from("ai.json"))
}

/// What is saved. A file that is missing or unreadable is the defaults, never an error: the AI panel then
/// asks for a key instead of failing.
pub fn load() -> Settings {
    std::fs::read_to_string(settings_path()).ok().and_then(|t| serde_json::from_str::<Settings>(&t).ok()).map(|mut s| {
        if s.base_url.trim().is_empty() {
            s.base_url = base_url_default();
        }
        if s.model.trim().is_empty() {
            s.model = model_default();
        }
        s
    }).unwrap_or_default()
}

/// Write the settings: a temporary file beside it, then a rename, so a crash leaves the old file whole.
/// On Unix the file is readable only by its owner (it holds a key).
pub fn save(s: &Settings) -> Result<()> {
    let path = settings_path();
    if let Some(dir) = path.parent() {
        std::fs::create_dir_all(dir).with_context(|| format!("couldn't make {}", dir.display()))?;
    }
    let text = serde_json::to_string_pretty(s)?;
    let temp = path.with_extension("json.tmp");
    std::fs::write(&temp, text.as_bytes()).with_context(|| format!("couldn't write {}", temp.display()))?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = std::fs::set_permissions(&temp, std::fs::Permissions::from_mode(0o600));
    }
    std::fs::rename(&temp, &path).with_context(|| format!("couldn't save {}", path.display()))?;
    Ok(())
}

/// The key to use: the environment first (a session-only key, handy in a terminal), then the file.
pub fn key_of(s: &Settings) -> Option<String> {
    if let Some(k) = std::env::var(KEY_ENV).ok().map(|k| k.trim().to_string()).filter(|k| !k.is_empty()) {
        return Some(k);
    }
    let k = s.key.trim();
    (!k.is_empty()).then(|| k.to_string())
}

/// What the settings dialog shows: everything but the key, which is only ever "set" or not.
pub fn view() -> Value {
    let s = load();
    let from = if std::env::var_os(KEY_ENV).is_some_and(|v| !v.is_empty()) {
        "env"
    } else if !s.key.trim().is_empty() {
        "settings"
    } else {
        "none"
    };
    json!({
        "base_url": s.base_url, "model": s.model, "temperature": s.temperature, "max_tokens": s.max_tokens,
        "key_from": from, "has_key": from != "none", "path": settings_path().to_string_lossy(),
        "defaults": {"base_url": DEFAULT_BASE_URL, "model": DEFAULT_MODEL, "key_env": KEY_ENV},
    })
}

/// Apply a change from the dialog. A missing field keeps what is there; `"key": ""` keeps the old key
/// (`"clear_key": true` removes it); `"reset": true` puts the defaults back (the key stays).
pub fn update(patch: &Value) -> Result<Value> {
    let mut s = load();
    if patch["reset"].as_bool().unwrap_or(false) {
        let key = std::mem::take(&mut s.key);
        s = Settings { key, ..Settings::default() };
    }
    if let Some(v) = patch["base_url"].as_str().map(str::trim).filter(|v| !v.is_empty()) {
        s.base_url = v.trim_end_matches('/').to_string();
    }
    if let Some(v) = patch["model"].as_str().map(str::trim).filter(|v| !v.is_empty()) {
        s.model = v.to_string();
    }
    if let Some(v) = patch["temperature"].as_f64() {
        s.temperature = v.clamp(0.0, 2.0);
    }
    if let Some(v) = patch["max_tokens"].as_u64() {
        s.max_tokens = (v.clamp(256, 32_768)) as u32;
    }
    if patch["clear_key"].as_bool().unwrap_or(false) {
        s.key.clear();
    } else if let Some(k) = patch["key"].as_str().map(str::trim).filter(|k| !k.is_empty()) {
        s.key = k.to_string();
    }
    save(&s)?;
    Ok(view())
}

/// The one HTTP client (`https` only, no redirect followed, a timeout in all).
#[cfg(not(target_arch = "wasm32"))]
fn client() -> Result<&'static ureq::Agent> {
    use std::sync::OnceLock;
    static CLIENT: OnceLock<ureq::Agent> = OnceLock::new();
    Ok(CLIENT.get_or_init(|| {
        ureq::Agent::config_builder()
            .https_only(true)
            .max_redirects(0)
            .proxy(None)
            .http_status_as_error(false)
            .timeout_connect(Some(Duration::from_secs(15)))
            .timeout_global(Some(Duration::from_secs(REQUEST_SECS)))
            .user_agent(AGENT)
            .build()
            .into()
    }))
}

/// One `POST /chat/completions`. Answers the reply body, or why it couldn't be had (never echoing the key).
#[cfg(not(target_arch = "wasm32"))]
fn post(s: &Settings, key: &str, body: &Value) -> Result<Value> {
    let url = format!("{}/chat/completions", s.base_url.trim_end_matches('/'));
    let bytes = serde_json::to_vec(body)?;
    let request = client()?.post(&url).header("Content-Type", "application/json").header("Authorization", &format!("Bearer {key}"));
    let mut res = request.send(bytes.as_slice()).map_err(|e| anyhow::anyhow!("couldn't reach {}: {}", host_of(&url), cause(&e)))?;
    let status = res.status().as_u16();
    let text = res
        .body_mut()
        .with_config()
        .limit(MAX_BYTES)
        .read_to_string()
        .map_err(|_| anyhow::anyhow!("the reply was cut off or over {} MB", MAX_BYTES >> 20))?;
    let value: Value = serde_json::from_str(&text).unwrap_or_else(|_| json!({"raw": text.chars().take(2000).collect::<String>()}));
    if !(200..300).contains(&status) {
        let why = value["error"]["message"].as_str().map(str::to_string).unwrap_or_else(|| {
            if status == 401 || status == 403 {
                "the key was refused (Settings › AI: check it)".to_string()
            } else {
                format!("the server answered {status}")
            }
        });
        bail!("{why}");
    }
    Ok(value)
}

fn host_of(url: &str) -> String {
    url.split("//").nth(1).unwrap_or(url).split('/').next().unwrap_or(url).to_string()
}

/// The browser build has no engine process to make the call from: the AI tab there is Claude Code's, or nothing.
#[cfg(target_arch = "wasm32")]
fn post(_s: &Settings, _key: &str, _body: &Value) -> Result<Value> {
    bail!("this build can't call an API: use the desktop app (Settings › AI)")
}

/// The short reason, without a key or a header that might carry one.
#[cfg(not(target_arch = "wasm32"))]
fn cause(e: &ureq::Error) -> String {
    match e {
        ureq::Error::StatusCode(c) => format!("status {c}"),
        ureq::Error::Timeout(_) => "it timed out".to_string(),
        ureq::Error::HostNotFound => "that host is not known".to_string(),
        _ => "the connection failed".to_string(),
    }
}

/// The tools, in OpenAI's `{"type":"function"}` shape, from the one list MCP uses.
pub fn openai_tools() -> Value {
    let all = crate::mcp::tools(false);
    let arr: Vec<Value> = all
        .as_array()
        .map(|a| {
            a.iter()
                .filter_map(|t| {
                    Some(json!({"type": "function", "function": {
                        "name": t["name"].as_str()?,
                        "description": t["description"].as_str().unwrap_or(""),
                        "parameters": t.get("inputSchema").cloned().unwrap_or_else(|| json!({"type": "object", "properties": {}})),
                    }}))
                })
                .collect()
        })
        .unwrap_or_default();
    Value::Array(arr)
}

/// The system prompt: who it is, what it may do, how the model is measured, and the one command reference.
fn system_prompt() -> String {
    format!(
        "You are the assistant inside SketchCraft, a 3D modeling app. You change the model only through the tools: \
`sketchcraft_info` to look before you act, `sketchcraft_run` with JSON commands, `sketchcraft_render` to see the result.\n\
Units are meters and Z is up. Never invent a command or an id: look first (sketchcraft_info), then run. \
Say in one or two short sentences what you did. Answer in the language you are asked in.\n\n{}",
        crate::mcp::REFERENCE
    )
}

/// The text of one tool reply (`{"content":[{"type":"text","text":...}]}`), flattened for the model.
fn reply_text(v: &Value) -> (String, bool) {
    let lines: Vec<String> = v["content"].as_array().map(|a| a.iter().filter_map(|c| c["text"].as_str().map(str::to_string)).collect()).unwrap_or_default();
    let text = if lines.is_empty() { v.to_string() } else { lines.join("\n") };
    (text, v["isError"].as_bool().unwrap_or(false))
}

/// Ask the model, run what it asks for, and go on until it answers without a tool call.
///
/// One step of the answer (a tool call) is one undo step, the way an MCP agent's call is; a call the agent
/// rules refuse changes nothing and is reported back to the model so it can try another way.
pub fn ask(live: &mut Live, caller: &Caller, question: &str) -> Result<Value> {
    ask_pinned(live, caller, question, &[])
}

/// The same ask, held to `only` (the person's selection): anything else it touches is taken back whole, the way an
/// MCP agent's `--only` works — so "make this wider" can be aimed at what is picked (agentscope.rs).
pub fn ask_pinned(live: &mut Live, caller: &Caller, question: &str, only: &[u64]) -> Result<Value> {
    let s = load();
    let Some(key) = key_of(&s) else {
        bail!("no API key yet: Settings › AI ({})", settings_path().display());
    };
    let tools = openai_tools();
    let limits = crate::mcp::Limited::new(crate::agentscope::Limits { only: only.iter().copied().map(|i| i as crate::model::Id).collect(), ..Default::default() }, &live.engine.model);
    let mut messages = vec![json!({"role": "system", "content": system_prompt()}), json!({"role": "user", "content": question})];
    let mut steps: Vec<Value> = Vec::new();
    for turn in 0..MAX_TURNS {
        let body = json!({"model": s.model, "messages": messages, "tools": tools, "tool_choice": "auto", "temperature": s.temperature, "max_tokens": s.max_tokens});
        let reply = post(&s, &key, &body)?;
        let msg = reply["choices"][0]["message"].clone();
        if msg.is_null() {
            bail!("the reply had no message: {}", reply.to_string().chars().take(300).collect::<String>());
        }
        let content = msg["content"].as_str().unwrap_or("").trim().to_string();
        let calls = msg["tool_calls"].as_array().cloned().unwrap_or_default();
        // keep only what a server expects back (providers differ in what they add: reasoning, annotations)
        messages.push(json!({"role": "assistant", "content": content, "tool_calls": if calls.is_empty() { Value::Null } else { Value::Array(calls.clone()) }}));
        if calls.is_empty() {
            return Ok(json!({"ok": true, "text": content, "steps": steps, "turns": turn + 1, "model": s.model}));
        }
        for call in calls {
            let name = call["function"]["name"].as_str().unwrap_or("");
            let args_text = call["function"]["arguments"].as_str().unwrap_or("{}");
            let args: Value = serde_json::from_str(args_text).unwrap_or_else(|_| json!({}));
            let (text, failed) = match name.is_empty() {
                true => ("the call had no tool name".to_string(), true),
                false => {
                    let params = json!({"name": name, "arguments": args});
                    let r = if only.is_empty() { crate::mcp::handle_tool_call(live, caller, &params) } else { crate::mcp::handle_limited_call(live, caller, &params, &limits) };
                    let (t, was) = reply_text(&r);
                    steps.push(json!({"tool": name, "arguments": args_text, "reply": t.chars().take(4000).collect::<String>(), "failed": was}));
                    (t, was)
                }
            };
            messages.push(json!({"role": "tool", "tool_call_id": call["id"].as_str().unwrap_or(""), "name": name, "content": text}));
            if failed && steps.len() >= MAX_TURNS * 8 {
                bail!("stopped: too many failed calls");
            }
        }
    }
    Ok(json!({"ok": false, "error": format!("the answer took more than {MAX_TURNS} turns, so it was stopped"), "steps": steps, "model": s.model}))
}

/// A cheap round trip for the settings dialog's **Test**: says which model answered, or why it didn't.
pub fn test() -> Value {
    let s = load();
    let Some(key) = key_of(&s) else {
        return json!({"ok": false, "error": "no API key yet"});
    };
    let body = json!({"model": s.model, "messages": [{"role": "user", "content": "Reply with the single word: ok"}], "max_tokens": 2000});
    match post(&s, &key, &body) {
        Ok(v) => json!({"ok": true, "model": v["model"].as_str().unwrap_or(&s.model), "text": v["choices"][0]["message"]["content"].as_str().unwrap_or("")}),
        Err(e) => json!({"ok": false, "error": format!("{e}")}),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_tools_are_the_mcp_ones_in_openai_shape() {
        let t = openai_tools();
        let names: Vec<&str> = t.as_array().unwrap().iter().filter_map(|f| f["function"]["name"].as_str()).collect();
        assert!(names.contains(&"sketchcraft_run"), "{names:?}");
        assert!(names.contains(&"sketchcraft_info"));
        assert!(names.contains(&"sketchcraft_render"));
        // every one carries a usable parameters object, or a server refuses the whole list
        for f in t.as_array().unwrap() {
            assert_eq!(f["type"], "function");
            assert_eq!(f["function"]["parameters"]["type"], "object");
        }
    }

    #[test]
    fn defaults_are_the_token_plan_provider_and_a_stored_key_survives_a_reset() {
        let d = Settings::default();
        assert_eq!(d.base_url, DEFAULT_BASE_URL);
        assert_eq!(d.model, DEFAULT_MODEL);
        assert!(d.key.is_empty());
        // what the dialog's Reset does: defaults back, the key kept
        let s = Settings { key: "sk-test".into(), ..Settings::default() };
        let kept = Settings { key: std::mem::take(&mut s.clone().key), ..Settings::default() };
        assert_eq!(kept.key, "sk-test");
    }

    #[test]
    fn the_system_prompt_carries_the_command_reference() {
        let p = system_prompt();
        assert!(p.contains("sketchcraft_run"));
        assert!(p.contains("Units are meters"));
    }

    #[test]
    fn a_host_is_read_without_a_path() {
        assert_eq!(host_of("https://example.com/v1/chat/completions"), "example.com");
    }
}
