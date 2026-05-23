use serde::{Deserialize, Serialize};
use serde_json::Value;
use thiserror::Error;

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct RenderOptions {
    #[serde(default)]
    pub inline: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct ParseOptions {
    #[serde(default)]
    pub inline: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct StoreSnapshot {
    #[serde(default)]
    pub users: Vec<StoreUser>,
    #[serde(default)]
    pub channels: Vec<StoreChannel>,
    #[serde(default)]
    pub stamps: Vec<StoreStamp>,
    #[serde(default)]
    pub extra: Value,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct StoreUser {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub display_name: Option<String>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct StoreChannel {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub path: Vec<String>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct StoreStamp {
    pub id: String,
    pub name: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct RenderResult {
    pub raw_text: String,
    pub rendered_text: String,
    pub plain_text: String,
    pub notification_text: String,
    #[serde(flatten)]
    pub semantics: SemanticInfo,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct ParseResult {
    pub raw_text: String,
    pub plain_text: String,
    pub notification_text: String,
    #[serde(default)]
    pub ast: Value,
    #[serde(flatten)]
    pub semantics: SemanticInfo,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct SemanticInfo {
    #[serde(default)]
    pub mentions: Vec<Mention>,
    #[serde(default)]
    pub channel_references: Vec<ChannelReference>,
    #[serde(default)]
    pub user_icon_references: Vec<UserIconReference>,
    #[serde(default)]
    pub stamps: Vec<StampReference>,
    #[serde(default)]
    pub stamp_effects: Vec<StampEffect>,
    #[serde(default)]
    pub spoilers: Vec<SpoilerRange>,
    #[serde(default)]
    pub embeddings: Vec<Embedding>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct Mention {
    pub raw: String,
    #[serde(default)]
    pub user_id: Option<String>,
    pub start: usize,
    pub end: usize,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct ChannelReference {
    pub raw: String,
    #[serde(default)]
    pub channel_id: Option<String>,
    pub start: usize,
    pub end: usize,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct UserIconReference {
    pub raw: String,
    #[serde(default)]
    pub user_id: Option<String>,
    pub start: usize,
    pub end: usize,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct StampReference {
    pub raw: String,
    #[serde(default)]
    pub stamp_id: Option<String>,
    pub start: usize,
    pub end: usize,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct StampEffect {
    pub raw: String,
    #[serde(default)]
    pub stamp_id: Option<String>,
    pub start: usize,
    pub end: usize,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct SpoilerRange {
    pub start: usize,
    pub end: usize,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct Embedding {
    pub raw: String,
    pub url: String,
    pub start: usize,
    pub end: usize,
}

#[derive(Debug, Error, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", tag = "kind", content = "message")]
pub enum TfmError {
    #[error("invalid input: {0}")]
    InvalidInput(String),
    #[error("internal error: {0}")]
    Internal(String),
}

pub fn render(
    input: &str,
    mut options: RenderOptions,
    store: StoreSnapshot,
) -> Result<RenderResult, TfmError> {
    options.inline = false;
    render_with_mode(input, options, store)
}

pub fn render_inline(
    input: &str,
    mut options: RenderOptions,
    store: StoreSnapshot,
) -> Result<RenderResult, TfmError> {
    options.inline = true;
    render_with_mode(input, options, store)
}

pub fn parse(
    input: &str,
    options: ParseOptions,
    _store: StoreSnapshot,
) -> Result<ParseResult, TfmError> {
    Ok(ParseResult {
        raw_text: input.to_owned(),
        plain_text: input.to_owned(),
        notification_text: input.to_owned(),
        ast: serde_json::json!({
            "type": if options.inline { "inlineDocument" } else { "document" },
            "children": []
        }),
        semantics: SemanticInfo::default(),
    })
}

fn render_with_mode(
    input: &str,
    options: RenderOptions,
    _store: StoreSnapshot,
) -> Result<RenderResult, TfmError> {
    let escaped = escape_html(input);
    let rendered_text = if options.inline {
        escaped
    } else {
        format!("<p>{escaped}</p>\n")
    };

    Ok(RenderResult {
        raw_text: input.to_owned(),
        rendered_text,
        plain_text: input.to_owned(),
        notification_text: input.to_owned(),
        semantics: SemanticInfo::default(),
    })
}

fn escape_html(input: &str) -> String {
    let mut escaped = String::with_capacity(input.len());
    for ch in input.chars() {
        match ch {
            '&' => escaped.push_str("&amp;"),
            '<' => escaped.push_str("&lt;"),
            '>' => escaped.push_str("&gt;"),
            '"' => escaped.push_str("&quot;"),
            '\'' => escaped.push_str("&#39;"),
            _ => escaped.push(ch),
        }
    }
    escaped
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn renders_paragraph_stub() {
        let result = render("hello", RenderOptions::default(), StoreSnapshot::default()).unwrap();

        assert_eq!(result.rendered_text, "<p>hello</p>\n");
        assert_eq!(result.raw_text, "hello");
        assert_eq!(result.plain_text, "hello");
        assert!(result.semantics.mentions.is_empty());
    }

    #[test]
    fn escapes_html_in_stub_renderer() {
        let result = render(
            "<b>&</b>",
            RenderOptions::default(),
            StoreSnapshot::default(),
        )
        .unwrap();

        assert_eq!(result.rendered_text, "<p>&lt;b&gt;&amp;&lt;/b&gt;</p>\n");
    }

    #[test]
    fn renders_inline_without_paragraph_wrapper() {
        let result =
            render_inline("hello", RenderOptions::default(), StoreSnapshot::default()).unwrap();

        assert_eq!(result.rendered_text, "hello");
    }
}
