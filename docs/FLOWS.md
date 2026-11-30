# Flows

## 1. End-to-end
```mermaid
flowchart TD
  A[Open app] --> B{First time?}
  B -- yes --> C[Consent dialog]
  B -- no --> D
  C --> D[Start: choose language by voice or tap]
  D --> E[Class: say 'start Aarav' or tap]
  E --> F[App: 'Aarav, are you ready?']
  F --> G[Level = Word]
  G --> H[Run up to 3 items]
  H --> I{Level decided?<br/>2 pass or 2 not yet}
  I -- no --> H
  I -- yes --> J{Passed?}
  J -- yes --> K{Next level up<br/>exists and not already failed?}
  J -- no --> L{Next level down<br/>exists and not already passed?}
  K -- yes --> H
  L -- yes --> H
  K -- no --> M[Placement = highest level passed]
  L -- no --> M
  M --> N[Result card + spoken summary]
  N --> O[Save locally + POST /api/results]
  O --> P{More children?}
  P -- yes --> E
  P -- no --> Q[Class view: groups + words to practise]
```

## 2. One item (attempt loop)
```mermaid
flowchart TD
  S[Show item, speak prompt] --> T[Listen]
  T --> R{Result}
  R -- teacher action --> U{repeat / skip / stop}
  U -- repeat --> S
  U -- skip --> X[Item counted as not yet]
  U -- stop --> Z[End assessment]
  R -- mic blocked / no support --> V[Switch to typed demo] --> T
  R -- silence --> W{3rd silence?}
  W -- no --> W1[Say 'Take your time'] --> T
  W -- yes --> M1[Teacher marks manually]
  R -- low confidence --> Y{More than 2 noise retries?}
  Y -- no --> Y1[Say 'a little noisy'] --> T
  Y -- yes --> M1
  R -- text --> L1{Right script?}
  L1 -- no --> L2[Say 'please read in Hindi/Kannada'] --> T
  L1 -- yes --> SC[Score: align words, drop English, last complete attempt]
  SC --> RT{Letter/word, not passed, first try?}
  RT -- yes --> RT1[Say 'try once more'] --> T
  RT -- no --> REV[Show Heard + colours, teacher may tap words, 3 s or Save and next]
  REV --> DONE[Item result]
  M1 --> DONE
  X --> DONE
```

## 3. Placement examples
| Sequence | Placement |
|---|---|
| Word pass, Sentence pass, Story fail | Sentences |
| Word pass, Sentence fail | Words |
| Word fail, Letter pass | Letters |
| Word fail, Letter fail | Starting to learn letters |
| Word pass, Sentence pass, Story pass | Stories |

## 4. Data flow
```mermaid
sequenceDiagram
  participant T as Teacher
  participant A as Web app
  participant S as Browser speech
  participant API as Server
  T->>A: tap or say 'start Aarav'
  A->>S: listen(hi-IN)
  S-->>A: transcript + confidence
  A->>A: scoreItem, levelOutcome, nextStep
  A->>A: save to localStorage
  A->>API: POST /api/results (name, level, missed words)
  T->>A: open class view
  A->>A: buildGroups(results)
```
