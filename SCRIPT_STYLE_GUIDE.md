# Bíblia de Roteiro Viral Original & Blindagem YouTube (Canal da Família 3D)

Guia oficial de roteiro para criar **Shorts animados 3D originais (30 s a 90 s)** estrelados pela nossa família em `src/characters/` e `src/assets/`.

> **Regra de Ouro de Originalidade:** Inspiramo-nos apenas na *mecânica narrativa* que funciona em histórias de família no YouTube Shorts (2ª pessoa imersiva, conflito imediato, tentativa-e-erro engenhosa, curiosidade real no meio da ação e virada final). **Nunca** copiamos nomes, bordões, piadas, lore, roteiros ou situações de nenhum outro canal.

---

## 1. Nosso Elenco & "Fatos Fixos" Originais (Continuidade do Canal)

Manter traços consistentes cria apego do público — e o YouTube permite explicitamente séries com personagens recorrentes, desde que cada episódio tenha enredo próprio e distinto.

| Personagem | Arquivo | Personalidade & "Fatos Fixos" Originais |
|---|---|---|
| **Protagonista** (Boné vermelho com raio + jaqueta jeans) | `src/characters/hero.ts` | Inventor criativo, curioso e meio teimoso; sempre tem uma ideia engenhosa usando ciência ou improviso caseiro. Quando está bolando um plano, nunca tira o boné do raio. Anda de skate pela cidade. |
| **Irmã** (Jardineira jeans + rabo de cavalo + estrela amarela) | `src/characters/family.ts` (`drawSister`) | Esperta, observadora e competitiva. Adora desafiar o irmão e sempre enxerga o furo óbvio no plano dele — mas quando os dois se juntam, formam uma dupla imbatível. |
| **Pai** (Camisa xadrez verde + óculos + botas) | `src/characters/family.ts` (`drawDad`) | Calmo, bem-humorado e habilidoso com consertos e matemática prática. Adora café, faz comentários secos e percebe gambiarras em 3 segundos. |
| **Mãe** (Cardigã terracota + saia jeans + argolas douradas) | `src/characters/family.ts` (`drawMom`) | Raciocínio rápido, acolhedora e super atenta. Tem o famoso olhar de "mãos na cintura" quando desconfia de algo, mas se emociona fácil com gestos verdadeiros da família. |
| **Cachorrinho Caramelo** (Coleira vermelha + medalha dourada) | `src/assets/petAndProps.ts` (`drawDog`) | O fator caos adorável da casa. Fareja qualquer segredo, rouba atenção na hora errada — e às vezes resolve o problema por puro acaso. |

---

## 1.5. Voz Oficial de Narração do Canal (Aprovada)

- **Voz escolhida:** **Opção 1 — Antonio (Jovem / Energético)**
- **Engine:** `edge-tts`
- **Modelo:** `pt-BR-AntonioNeural`
- **Parâmetros oficiais:** `--rate="+12%" --pitch="+4Hz"`
- **Masterização padrão:** 48 kHz estéreo normalizado com `ffmpeg` (`loudnorm=I=-16:TP=-1.5:LRA=11`), mixado com SFX sob medida e trilha variada por episódio.

---

## 2. Fórmula Narrativa Original (Ritmo Viral para Shorts)

Funciona tanto em **Shorts curtos (30–45 s, ~95–150 palavras)** quanto em **Shorts narrativos completos (55–75 s, ~180–250 palavras)**:

1. **Gancho Imediato (0–4 s) — Conflito + Prazo ou Aposta:**
   - Coloque o espectador direto na pele do protagonista em **2ª pessoa (`"Você..."`)** ou em ação já acontecendo.
   - Sem introdução, sem "oi galera", sem explicar o óbvio.
   - *Variação obrigatória de abertura* (alterne entre episódios):
     - Prazo apertado: *"Você tem 15 minutos antes dos seus pais voltarem do mercado..."*
     - Aposta/Desafio: *"Sua irmã jurou que ninguém consegue atravessar a praça sem..."*
     - Erro já acontecido: *"O cachorro acabou de enterrar a única chave do carro no quintal..."*
     - Mistério no bairro: *"Todo dia às quatro da tarde, o relógio da praça para exatamente no mesmo minuto..."*
     - Diálogo seco (*cold open*): *"Seu pai olhou pra gambiarra, tomou um gole de café e disse: 'dou três minutos pra cair'."*

2. **O Plano Óbvio que Falha (4–12 s) — Comédia + Inteligência:**
   - Mostre rapidamente por que a solução mais simples dá errado (1 frase + gag visual rápida). Isso faz o espectador rir e prepara terreno para o plano esperto.

3. **Plano Engenhoso + Micro-Fato Real (12–42 s) — Escada de 3 Degraus:**
   - Construa a solução em **2 ou 3 etapas crescentes** com um **quase-flagra ou obstáculo inesperado** no meio.
   - **Diferencial obrigatório:** insira **1 princípio real de física, matemática, natureza ou engenharia cotidiana** que resolva o problema visualmente (ex.: centro de gravidade, alavanca, refração, efeito sifão, triangulação, atrito, acústica).
   - *Regra visual:* nunca narre o que a câmera já está mostrando sozinha — deixe a expressão do personagem e os efeitos sonoros entregarem metade da piada.

4. **Virada / Payoff Final (Últimos 8–15 s):**
   - Subverta a expectativa de forma satisfatória — alterne os tipos de final para não ficar previsível:
     - **Virada cômica (tiro pela culatra leve):** o plano funciona perfeitamente, mas um detalhe bobo (ou o cachorrinho) entrega tudo.
     - **Virada emocionante / coração:** o que parecia bagunça vira uma surpresa linda pra Mãe, pro Pai ou pra Irmã.
     - **Virada inteligente:** quem parecia estar perdendo já tinha previsto o golpe dois passos antes.
     - **Mistério aberto leve:** resolve o episódio de hoje, mas deixa uma pista engraçada sobre o bairro.

5. **Fechamento Natural (Opcional, sem spam):**
   - Encerre com uma frase seca de impacto (*callback* do começo) ou, apenas quando fizer sentido real com a história, **uma pergunta genuína ligada ao dilema** — nunca apelo repetitivo de engajamento.

---

## 3. Blindagem Contra Regras do YouTube (Conteúdo Inautêntico / Repetitivo / Em Massa — 2025–2026)

Em julho de 2025 o YouTube renomeou "conteúdo repetitivo" para **"Conteúdo Inautêntico"** (atualizado em julho de 2026 em 3 pilares + atualização de alcance de Shorts originais em outubro de 2026). A revisão é feita **no canal inteiro**, não só num vídeo isolado.

### O que o YouTube PROÍBE (e como evitamos 100%)
1. **Mesmo enredo com "troca de skin" (Template Storytelling):**
   - *Risco:* colocar os mesmos personagens sempre na mesma situação com o mesmo desfecho (ex.: todo vídeo ser "irmã dedura → protagonista faz pegadinha → leva bronca").
   - *Nossa regra:* **Rotação de 5 Arquétipos de Episódio** — nunca repetir o mesmo arquétipo em 2 vídeos seguidos:
     - **A. Desafio Científico entre Irmãos** (aposta criativa usando física/lógica real)
     - **B. Corrida Contra o Relógio** (consertar um imprevisto em casa ou na rua antes de um prazo)
     - **C. Mistério da Cidade** (investigar algo curioso na Praça, Torre do Relógio, Padaria ou Ponto de Ônibus)
     - **D. Operação em Família / Surpresa** (protagonista e irmã se unem para ajudar o Pai, a Mãe ou o Cachorro)
     - **E. Experimento de Quintal ("Será que funciona?")** (testar uma ideia maluca mas real com consequências hilárias)

2. **Teste da Troca de Título (obrigatório antes de produzir):**
   - Pergunta: *"Se eu trocar o título deste Short com o do vídeo anterior, o espectador percebe em 3 segundos que são histórias e cenários completamente diferentes?"*
   - Se a resposta for "mais ou menos", **reescreva antes de animar**.

3. **Variação Visual Real (anti-produção em massa):**
   - **Cenários alternados:** alterne entre Sala, Cozinha/Mesa de Jantar, Frente da Casa, Rua Comercial/Lojas, Praça da Fonte, Ponto de Ônibus e Pôr do Sol Dourado vs. Dia Ensolarado. Nunca 2 episódios seguidos no mesmo enquadramento!
   - **Prop/Objeto exclusivo por episódio:** cada episódio deve trazer ao menos **1 ou 2 objetos 3D ou animações exclusivas** daquela história (não apenas trocar a voz sobre a mesma animação!).
   - **Variação de câmera e iluminação:** mude planos (aéreo da cidade, tracking de skate, close-up dramático, golden hour) conforme o clima da história.

4. **Variação de Áudio & Ritmo:**
   - **Sem frases-chavão idênticas em todo vídeo:** varie a estrutura de abertura, o ritmo das pausas, o estilo da trilha (leve/pizzicato, suspense, corrida animada, calorosa) e o encerramento.
   - **SFX feitos sob medida para as ações do episódio**, nunca só música de fundo genérica em loop.

5. **Segurança de Monetização & Conteúdo Adequado para Anunciantes:**
   - **Zero conteúdo angustiante, perigoso ou manipulador:** nada de pegadinhas perigosas copiáveis na vida real (fogo, choque, trancar pessoas, violência física) — humor sempre criativo, inteligente e seguro para todas as idades!
   - **Zero spam de engajamento (*engagement bait*):** nunca usar truques artificiais ("comente seu gif", "digite SIM 5 vezes", falsos sorteios).
   - **Zero conselho médico, financeiro ou jurídico por persona IA:** canal 100% focado em entretenimento narrativo animado + curiosidades reais leves.
   - **Nota de ficção na descrição** quando houver invenções malucas (ex.: *"História fictícia animada — não tente reproduzir invenções em casa."*).

---

## 4. Checklist Pré-Produção (Rodar Antes de Renderizar Cada Short)

- [ ] **Arquétipo diferente** do último episódio publicado (A / B / C / D / E)?
- [ ] **Passa no Teste da Troca de Título** (premissa, conflito e desfecho únicos)?
- [ ] **Cenário principal diferente** do vídeo anterior + iluminação coerente (Dia ou Golden Hour)?
- [ ] **Pelo menos 1 objeto/prop ou mecânica visual nova** criada para esta história?
- [ ] **1 fato real / lógica cotidiana** integrada naturalmente à virada da história?
- [ ] **Gancho nos primeiros 3 segundos** com conflito claro e zero enrolação?
- [ ] **Zero cópia** de nomes, bordões, piadas ou tramas de outros canais?
- [ ] **100% seguro** (sem pegadinhas perigosas, sem clickbait manipulador, sem spam nos comentários)?
