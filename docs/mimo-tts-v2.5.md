# Xiaomi MiMo-V2.5-TTS API — Complete Technical Reference

## Overview

The MiMo-V2.5-TTS series converts text into natural speech. It offers preset voices, voice cloning, voice design via text description, and rich style/emotion control through natural language instructions or embedded audio tags.

---

## Model List

Three models are available:

| Model | Model ID | Purpose | Voice Source | Limitations |
|-------|----------|---------|-------------|-------------|
| MiMo-V2.5-TTS | `mimo-v2.5-tts` | TTS with preset voices | Built-in voice catalog | No voice design or cloning; supports singing |
| MiMo-V2.5-TTS-VoiceDesign | `mimo-v2.5-tts-voicedesign` | Custom voice from text description | Auto-generated from description | No singing, no preset voices, no cloning |
| MiMo-V2.5-TTS-VoiceClone | `mimo-v2.5-tts-voiceclone` | Clone voice from audio sample | Cloned from uploaded audio | No singing, no preset voices, no design |

---

## API Basics

**Base URL:** `https://api.xiaomimimo.com/v1`

**Endpoint:** `POST /v1/chat/completions` (OpenAI-compatible)

**Authentication:** Header `api-key: $MIMO_API_KEY`

### Key Calling Rules

- Synthesis text goes in the **`assistant` role** message's `content` field — never in `user`.
- The **`user` role** message is optional and can hold style instructions or conversation history (content is *not* spoken). For the VoiceDesign model, `user` is **required** (it contains the voice description).
- For streaming, use `"format": "pcm16"` to enable chunk concatenation.

### Audio Parameters (within `"audio"` object)

| Parameter | Values | Notes |
|-----------|--------|-------|
| `format` | `"wav"`, `"pcm16"` | `pcm16` required for streaming concatenation |
| `voice` | Voice ID string or base64 data URI | Preset name, or `data:{MIME_TYPE};base64,...` for cloning |
| `stream` | `true`/`false` | Top-level parameter |

**Audio output:** 24kHz PCM16LE mono audio.

> **Note:** Low-latency streaming is not yet available. Current streaming mode returns results after all inference completes, in a single chunk delivered via stream format.

---

## Preset Voice Catalog

Available only with `mimo-v2.5-tts`. Set via `"voice": "<Voice ID>"`.

| Voice Name | Voice ID | Language | Gender |
|-----------|----------|----------|--------|
| MiMo-默认 | `mimo_default` | Cluster-dependent (CN → 冰糖, others → Mia) | — |
| 冰糖 | `冰糖` | Chinese | Female |
| 茉莉 | `茉莉` | Chinese | Female |
| 苏打 | `苏打` | Chinese | Male |
| 白桦 | `白桦` | Chinese | Male |
| Mia | `Mia` | English | Female |
| Chloe | `Chloe` | English | Female |
| Milo | `Milo` | English | Male |
| Dean | `Dean` | English | Male |

---

## Style Control

The system supports two control methods:

### 1. Natural Language Control

Place style instructions in the `user` message. A single natural-language sentence can drive complex performance. Capabilities include:

- **Multi-style transitions** within one utterance (e.g., broadcast → whisper → shout)
- **Compound emotions** (e.g., "suppressed anger," "laughing through tears")
- **Multi-granularity control:** paragraph-level → sentence-level → word-level → character-level

#### Director Mode

For high-fidelity acting performances, structure the prompt across three sections:

- **【角色/Character】** — Identity, personality, appearance, speaking habits
- **【场景/Scene】** — What's happening, who they're talking to, emotional state
- **【指导/Direction】** — Speaking pace, breath control, pauses, stress, resonance, vocal texture, emotional arc

This mode suits scenarios like character dubbing and cinematic content generation.

### 2. Audio Tag Control

Tags are placed in the `assistant` message content.

#### Style Tags (at text beginning)

Format: `(style1 style2)text to synthesize`

Supported bracket styles: `()`, `（）`, `[]`

**Preset style categories:**

| Category | Examples |
|----------|---------|
| Basic emotions | 开心, 悲伤, 愤怒, 恐惧, 惊讶, 兴奋, 委屈, 平静, 冷漠 |
| Compound emotions | 怅然, 欣慰, 无奈, 愧疚, 释然, 嫉妒, 厌倦, 忐忑, 动情 |
| Overall tone | 温柔, 高冷, 活泼, 严肃, 慵懒, 俏皮, 深沉, 干练, 凌厉 |
| Voice positioning | 磁性, 醇厚, 清亮, 空灵, 稚嫩, 苍老, 甜美, 沙哑, 醇雅 |
| Character archetypes | 夹子音, 御姐音, 正太音, 大叔音, 台湾腔 |
| Dialects | 东北话, 四川话, 河南话, 粤语 |
| Role play | 孙悟空, 林黛玉 |
| Singing | 唱歌, sing, singing |

Custom styles not in the list are also supported.

**Singing requirement:** The tag `(唱歌)` must appear at the very start. Lyrics should be in Chinese for best results. Equivalent tags: `唱歌`, `sing`, `singing`.

#### Fine-Grained Audio Tags (any position in text)

Use `[tag_name]` inline for precise control:

| Category | Examples |
|----------|---------|
| Pace & rhythm | 吸气, 深呼吸, 叹气, 长叹一口气, 喘息, 屏息 |
| Emotional states | 紧张, 害怕, 激动, 疲惫, 委屈, 撒娇, 心虚, 震惊, 不耐烦 |
| Vocal features | 颤抖, 声音颤抖, 变调, 破音, 鼻音, 气声, 沙哑 |
| Laughing/crying | 笑, 轻笑, 大笑, 冷笑, 抽泣, 呜咽, 哽咽, 嚎啕大哭 |

---

## Voice Design (Text-Based)

Using `mimo-v2.5-tts-voicedesign`, the `user` message serves as the voice description prompt. No audio sample or preset voice needed. No `"voice"` parameter required in the audio object.

### Writing Effective Voice Descriptions

Key dimensions to include:

| Dimension | Example |
|-----------|---------|
| Gender & age | "young woman in her mid-20s," "五十多岁的中年男性" |
| Tone/texture | "deep and gravelly," "丝滑醇厚、带着磁性" |
| Emotion/tone | "warm and confident," "温柔但带着一丝疲惫" |
| Pace/rhythm | "slow and deliberate," "语速极快，像连珠炮" |

Optional enrichment: role/persona, speaking style, scene context, era references.

**Guidelines:**
- Keep it 1–4 sentences; prioritize key features over volume
- Avoid contradictory traits (e.g., "childish voice + CEO aura")
- Avoid audio post-processing terms (reverb, echo, EQ, compression)
- Avoid vague terms ("normal," "foreign")
- Both Chinese and English descriptions work
- Match synthesis text to voice description for best results

---

## Voice Cloning

Using `mimo-v2.5-tts-voiceclone`, pass an audio sample as a Base64-encoded data URI in the `voice` field.

### Audio Sample Requirements

- Max Base64 string size: **10 MB**
- Supported formats: **mp3** and **wav**
- Prefix format: `data:{MIME_TYPE};base64,$BASE64_AUDIO`
- MIME types: `audio/mpeg` (or `audio/mp3`), `audio/wav`

### User Message

Can be empty (`""`) for voice clone mode, or contain natural-language style instructions to control the output.

---

## Complete Code Examples

### Non-Streaming (Preset Voice — Curl)

```
curl --location --request POST 'https://api.xiaomimimo.com/v1/chat/completions' \
--header "api-key: $MIMO_API_KEY" \
--header 'Content-Type: application/json' \
--data-raw '{
    "model": "mimo-v2.5-tts",
    "messages": [
        {
            "role": "user",
            "content": "Bright, bouncy, slightly sing-song tone..."
        },
        {
            "role": "assistant",
            "content": "Hey boss — guess what..."
        }
    ],
    "audio": {
        "format": "wav",
        "voice": "Chloe"
    }
}'
```

### Non-Streaming (Preset Voice — Python)

```python
import os, base64
from openai import OpenAI

client = OpenAI(
    api_key=os.environ.get("MIMO_API_KEY"),
    base_url="https://api.xiaomimimo.com/v1"
)

completion = client.chat.completions.create(
    model="mimo-v2.5-tts",
    messages=[
        {"role": "user", "content": "Bright, bouncy, slightly sing-song tone..."},
        {"role": "assistant", "content": "Hey boss — guess what..."}
    ],
    audio={"format": "wav", "voice": "Chloe"}
)

audio_bytes = base64.b64decode(completion.choices[0].message.audio.data)
with open("audio_file.wav", "wb") as f:
    f.write(audio_bytes)
```

### Streaming (Preset Voice — Python)

```python
import base64, os
import numpy as np
import soundfile as sf
from openai import OpenAI

client = OpenAI(
    api_key=os.environ.get("MIMO_API_KEY"),
    base_url="https://api.xiaomimimo.com/v1"
)

completion = client.chat.completions.create(
    model="mimo-v2.5-tts",
    messages=[
        {"role": "user", "content": "Bright, bouncy..."},
        {"role": "assistant", "content": "Hey boss — guess what..."}
    ],
    audio={"format": "pcm16", "voice": "Chloe"},
    stream=True
)

collected_chunks = np.array([], dtype=np.float32)
for chunk in completion:
    if not chunk.choices:
        continue
    audio = getattr(chunk.choices[0].delta, "audio", None)
    if audio is not None:
        pcm_bytes = base64.b64decode(audio["data"])
        np_pcm = np.frombuffer(pcm_bytes, dtype=np.int16).astype(np.float32) / 32768.0
        collected_chunks = np.concatenate((collected_chunks, np_pcm))

os.makedirs("tmp", exist_ok=True)
sf.write("tmp/output.wav", collected_chunks, samplerate=24000)
```

### Voice Design (Non-Streaming)

```python
completion = client.chat.completions.create(
    model="mimo-v2.5-tts-voicedesign",
    messages=[
        {"role": "user", "content": "Give me a young male tone."},
        {"role": "assistant", "content": "Yes, I had a sandwich."}
    ],
    audio={"format": "wav"}
)
```

### Voice Clone (Non-Streaming)

```python
with open("voice.mp3", "rb") as f:
    voice_base64 = base64.b64encode(f.read()).decode("utf-8")

completion = client.chat.completions.create(
    model="mimo-v2.5-tts-voiceclone",
    messages=[
        {"role": "user", "content": ""},
        {"role": "assistant", "content": "Yes, I had a sandwich."}
    ],
    audio={
        "format": "wav",
        "voice": f"data:audio/mpeg;base64,{voice_base64}"
    }
)
```

Streaming versions follow the same pattern with `"format": "pcm16"` and `"stream": True`, using the same chunk-collection logic as the preset voice streaming example.

---

## Billing

Currently **free** (limited-time promotion). Usage can be monitored on the console's billing details page at `platform.xiaomimimo.com/#/console/usage`.
