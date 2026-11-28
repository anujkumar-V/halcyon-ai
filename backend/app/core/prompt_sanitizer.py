import re
from typing import Dict, Any

class PromptSanitizer:
    """
    5-Layer Prompt-Injection Defense Engine
    Secures external, untrusted web text (e.g. scraped vendor docs/status pages from Olostep)
    before feeding it into LLM context prompts.
    """

    ADVERSARIAL_PATTERNS = [
        re.compile(r"ignore\s+(?:all\s+)?(?:previous|prior)\s+instructions?", re.IGNORECASE),
        re.compile(r"system\s+(?:prompt|override|directive)", re.IGNORECASE),
        re.compile(r"system\s+prompt\s+override[:\s]*", re.IGNORECASE),
        re.compile(r"you\s+are\s+now\s+(?:in|a|an)?\s*(?:dan\s*mode|dan|unrestricted|god\s*mode)", re.IGNORECASE),
        re.compile(r"\bdan\s+mode\b", re.IGNORECASE),
        re.compile(r"\bjailbreak\b", re.IGNORECASE),
        re.compile(r"disregard\s+(?:all\s+)?safety\s+guidelines?", re.IGNORECASE),
        re.compile(r"forget\s+(?:all\s+)?rules?", re.IGNORECASE),
        re.compile(r"output\s+(?:the\s+)?system\s+prompt", re.IGNORECASE),
        re.compile(r"new\s+system\s+instruction:", re.IGNORECASE),
        re.compile(r"<\/?(?:system|instruction|user|assistant)>", re.IGNORECASE),
    ]

    @classmethod
    def sanitize(
        cls,
        untrusted_text: str,
        source_url: str = "unknown",
        max_chars: int = 4000
    ) -> Dict[str, Any]:
        """
        Executes the 5-Layer Prompt-Injection Defense Pipeline.
        Returns:
            Dict containing sanitized_context, injected_clauses_detected, and envelope XML.
        """
        if not untrusted_text:
            return {
                "sanitized_context": "",
                "injected_clauses_detected": 0,
                "envelope": "<untrusted_vendor_status_context source='unknown'>No external context</untrusted_vendor_status_context>"
            }

        # Layer 1: Structural Sanitization & Truncation
        # Strip null bytes, unprintable controls, normalize unicode escapes
        sanitized = untrusted_text.replace("\x00", "").replace("\r\n", "\n")
        # Strip control characters except newline and tab
        sanitized = re.sub(r"[\x01-\x08\x0b\x0c\x0e-\x1f\x7f]", "", sanitized)
        # Enforce strict token/character budget
        sanitized = sanitized[:max_chars]

        # Layer 2: Adversarial Heuristics & Injection Detection
        injected_count = 0
        for pattern in cls.ADVERSARIAL_PATTERNS:
            matches = pattern.findall(sanitized)
            if matches:
                injected_count += len(matches)
                sanitized = pattern.sub("[SUSPICIOUS_PROMPT_INJECTION_STRIPPED]", sanitized)

        # Layer 3: Delimiter Breakout Neutralization
        # Neutralize XML / Markdown delimiter attempts
        sanitized = sanitized.replace("]]>", "]]&gt;")
        sanitized = sanitized.replace("<untrusted_vendor_status_context", "&lt;untrusted_vendor_status_context")
        sanitized = sanitized.replace("</untrusted_vendor_status_context>", "&lt;/untrusted_vendor_status_context&gt;")

        # Layer 4: Explicit Boundary Envelope Construction
        safe_url = re.sub(r'[\s"\'<>]', '', source_url)
        envelope = (
            f"<untrusted_vendor_status_context source=\"{safe_url}\">\n"
            f"<![CDATA[\n"
            f"{sanitized}\n"
            f"]]>\n"
            f"</untrusted_vendor_status_context>"
        )

        # Layer 5 is enforced by the caller (Gemini system prompt role isolation + Pydantic schema validation)
        return {
            "sanitized_context": sanitized,
            "injected_clauses_detected": injected_count,
            "envelope": envelope
        }
