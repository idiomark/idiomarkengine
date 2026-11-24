# Game Developer Integration Guide

This guide covers how to use Cabinet SDK in game development workflows for NPCs, dialogue systems, and AI characters.

## Quick Start for Game Devs

### 1. Install SDK

```bash
npm install @idiomark/cabinet-sdk
```

### 2. Get a Specimen

```typescript
import { Cabinet } from '@idiomark/cabinet-sdk'

const cabinet = new Cabinet({ apiKey: process.env.CABINET_API_KEY })

// Get a character for your NPC
const merchant = await cabinet.getSpecimen('hermes-greek-pantheon')

// Get dialogue-ready data
const dialogueData = merchant.forEngine('unity')
```

---

## Unity Integration

### Download Pack

```typescript
// Download Unity-ready pack
const blob = await cabinet.packs.download('greek-pantheon-v1', 'unity')

// In Unity, extract to Assets/Cabinet/
```

### Pack Structure (Unity)

```
Assets/
└── Cabinet/
    └── GreekPantheon/
        ├── ScriptableObjects/
        │   ├── Zeus.asset
        │   ├── Athena.asset
        │   └── ...
        ├── DialogueTemplates/
        │   ├── ZeusDialogue.asset
        │   └── ...
        └── CabinetManifest.asset
```

### Using in C#

```csharp
// ScriptableObject structure
[CreateAssetMenu(fileName = "Specimen", menuName = "Cabinet/Specimen")]
public class SpecimenData : ScriptableObject
{
    public string id;
    public string name;
    public string title;
    public VoiceProfile voice;
    public string[] expertise;
    public DialoguePattern[] dialoguePatterns;
    public BehaviorTrait[] behaviorTraits;
    public float spiciness;
}

[System.Serializable]
public class DialoguePattern
{
    public string trigger;
    public string[] responses;
    public float weight = 1.0f;
}

[System.Serializable]
public class BehaviorTrait
{
    public string name;
    public float value;
}

// Usage
public class NPCController : MonoBehaviour
{
    [SerializeField] private SpecimenData specimen;

    public string GetResponse(string trigger)
    {
        var pattern = specimen.dialoguePatterns
            .FirstOrDefault(p => p.trigger == trigger);

        if (pattern != null)
        {
            return pattern.responses[Random.Range(0, pattern.responses.Length)];
        }

        return null;
    }
}
```

---

## Unreal Engine Integration

### Download Pack

```typescript
const blob = await cabinet.packs.download('greek-pantheon-v1', 'unreal')
```

### Pack Structure (Unreal)

```
Content/
└── Cabinet/
    └── GreekPantheon/
        ├── DataTables/
        │   ├── DT_Specimens.uasset
        │   └── DT_Dialogue.uasset
        └── Blueprints/
            └── BP_CabinetNPC.uasset
```

### Data Table Structure

```cpp
// SpecimenRow.h
USTRUCT(BlueprintType)
struct FDialoguePattern
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Trigger;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    TArray<FString> Responses;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    float Weight = 1.0f;
};

USTRUCT(BlueprintType)
struct FSpecimenRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Id;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Name;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Title;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    TArray<FDialoguePattern> DialoguePatterns;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    TMap<FString, float> BehaviorTraits;
};
```

### Blueprint Usage

```cpp
// In your NPC Blueprint
UFUNCTION(BlueprintCallable, Category = "Cabinet")
FString GetDialogueResponse(FString Trigger);

// Implementation
FString ANPCCharacter::GetDialogueResponse(FString Trigger)
{
    if (SpecimenDataTable && CurrentSpecimenId != NAME_None)
    {
        FSpecimenRow* Row = SpecimenDataTable->FindRow<FSpecimenRow>(
            CurrentSpecimenId,
            TEXT("GetDialogueResponse")
        );

        if (Row)
        {
            for (const auto& Pattern : Row->DialoguePatterns)
            {
                if (Pattern.Trigger == Trigger && Pattern.Responses.Num() > 0)
                {
                    int32 Index = FMath::RandRange(0, Pattern.Responses.Num() - 1);
                    return Pattern.Responses[Index];
                }
            }
        }
    }
    return FString();
}
```

---

## Godot Integration

### Download Pack

```typescript
const blob = await cabinet.packs.download('greek-pantheon-v1', 'godot')
```

### Pack Structure (Godot 4)

```
res://
└── cabinet/
    └── greek_pantheon/
        ├── specimens/
        │   ├── zeus.tres
        │   ├── athena.tres
        │   └── ...
        └── manifest.tres
```

### Resource Structure (GDScript)

```gdscript
# specimen_resource.gd
class_name SpecimenResource
extends Resource

@export var id: String
@export var name: String
@export var title: String
@export var voice_tone: String
@export var expertise: Array[String] = []
@export var dialogue_patterns: Array[DialoguePattern] = []
@export var behavior_traits: Dictionary = {}

# dialogue_pattern.gd
class_name DialoguePattern
extends Resource

@export var trigger: String
@export var responses: Array[String] = []
@export var weight: float = 1.0
```

### Usage in Scene

```gdscript
# npc_controller.gd
extends Node

@export var specimen: SpecimenResource

func get_response(trigger: String) -> String:
    for pattern in specimen.dialogue_patterns:
        if pattern.trigger == trigger and pattern.responses.size() > 0:
            return pattern.responses.pick_random()
    return ""

func _on_player_interacted(player_message: String):
    var trigger = _detect_trigger(player_message)
    var response = get_response(trigger)
    _speak(response)
```

---

## Generic JSON Format

For custom engines or other integrations:

```typescript
const blob = await cabinet.packs.download('greek-pantheon-v1', 'generic')
const pack = JSON.parse(await blob.text())
```

### Structure

```json
{
  "id": "greek-pantheon-v1",
  "name": "Greek Pantheon NPC Pack",
  "version": "1.0.0",
  "specimens": [
    {
      "specimenId": "zeus-greek-pantheon",
      "dialoguePatterns": [
        {
          "trigger": "greeting",
          "responses": [
            "Mortal, you dare approach the king of Olympus?",
            "Speak, for Zeus grants you audience."
          ],
          "weight": 1.0
        }
      ],
      "behaviorTraits": [
        { "name": "authority", "value": 0.95, "description": "Commands respect naturally" },
        { "name": "temper", "value": 0.7, "description": "Quick to anger when challenged" }
      ],
      "relationshipModifiers": [
        { "targetCategory": "titan", "modifier": -0.5, "reason": "Ancient rivalry" },
        { "targetCategory": "hero", "modifier": 0.3, "reason": "Favors brave mortals" }
      ],
      "voiceConfig": {
        "pitch": 0.8,
        "speed": 0.9,
        "style": "commanding"
      },
      "knowledgeDomains": ["leadership", "justice", "weather", "fate"]
    }
  ]
}
```

---

## Real-Time Chat API

For AI-driven NPCs that generate dynamic responses:

```typescript
// Server-side (Node.js)
import { Cabinet } from '@idiomark/cabinet-sdk'

const cabinet = new Cabinet({ apiKey: process.env.CABINET_API_KEY })

// Express endpoint for NPC chat
app.post('/npc/:id/chat', async (req, res) => {
  const { id } = req.params
  const { message, history } = req.body

  const response = await cabinet.chat.chat(id, {
    messages: [
      ...history,
      { role: 'user', content: message }
    ],
    options: {
      temperature: 0.8,
      maxTokens: 150,
    }
  })

  res.json({
    response: response.message.content,
    specimenId: id,
  })
})
```

---

## Behavior System Integration

### Relationship Modifiers

Use relationship modifiers to affect NPC interactions:

```typescript
// Get relationship between two specimen categories
const getRelationshipModifier = (npc1, npc2) => {
  const modifier = npc1.relationshipModifiers.find(
    m => m.targetCategory === npc2.category
  )
  return modifier?.modifier ?? 0
}

// Apply to dialogue selection
const selectDialogue = (npc, playerType, dialogueOptions) => {
  const modifier = getRelationshipModifier(npc, playerType)

  // Bias selection based on relationship
  return dialogueOptions
    .map(option => ({
      ...option,
      adjustedWeight: option.weight * (1 + modifier)
    }))
    .sort((a, b) => b.adjustedWeight - a.adjustedWeight)[0]
}
```

### Behavior Traits

Map traits to game systems:

```typescript
// Example: Map traits to game mechanics
const traitToMechanic = {
  authority: (value) => ({
    intimidationBonus: value * 10,
    leadershipRadius: value * 5
  }),
  temper: (value) => ({
    angerThreshold: 100 - (value * 50),
    rageDuration: value * 3
  }),
  wisdom: (value) => ({
    hintChance: value * 0.3,
    puzzleSkipChance: value * 0.1
  })
}

const applyTraits = (specimen) => {
  return specimen.behaviorTraits.map(trait => ({
    name: trait.name,
    ...traitToMechanic[trait.name]?.(trait.value)
  }))
}
```

---

## Pricing for Game Devs

| Plan | API Calls | Pack Downloads | Price |
|------|-----------|----------------|-------|
| Hobby | 10K/mo | 1 pack | Free |
| Indie | 100K/mo | 5 packs | $29/mo |
| Studio | 1M/mo | Unlimited | $199/mo |

### Pack Pricing (One-Time)

| Pack | Specimens | Price |
|------|-----------|-------|
| Single Category | ~12 | $9.99 |
| Pantheon Bundle | ~50 | $29.99 |
| Full Cabinet | ~400 | $99.99 |

---

## Next Steps

1. **Browse categories** at [cabinet.idiomarkprotocol.com](https://cabinet.idiomarkprotocol.com)
2. **Download a sample pack** to test integration
3. **Join Discord** for game dev support
4. **Request custom packs** for your specific needs
