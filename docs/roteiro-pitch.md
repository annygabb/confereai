# Roteiro do vídeo de pitch (37 s)

Vídeo: [`docs/pitch/confere-ai-pitch.mp4`](pitch/confere-ai-pitch.mp4) (1920 x 1080, 60 fps), em estilo de motion design: o texto se monta palavra por palavra no tempo da voz, a câmera vai até cada toque na tela e um objeto vira o próximo (a conversa vira uma parede de golpes, o ícone vira o site, o site vira o celular, o Pix vira a marca). Narração com voz sintética gerada na ElevenLabs (voz "Raquel - Expressive and Energetic"). A legenda está gravada na imagem, então o vídeo também funciona sem som. A trilha é própria, composta por código para este vídeo (tensão até a virada em 0:11, depois esperança) e baixa sozinha quando a voz fala, sem direito autoral de terceiros.

Slides: [`docs/pitch/confere-ai-apresentacao.pdf`](pitch/confere-ai-apresentacao.pdf) (12 slides).

Os números estão na bibliografia de [perguntas-projeto.md](perguntas-projeto.md#bibliografia): "mais de 2 milhões de estelionatos" vem dos 2.261.055 registrados em 2025, e o slide de "depois do Pix" mostra que mais de 97% não chegam ao Judiciário (B1). As mensagens e nomes mostrados são fictícios.

## Narração, com o tempo de cada frase

| Tempo | Tela | Fala |
|---|---|---|
| 0:00 a 0:03 | Mensagem fictícia chegando | "Oi, mãe. Mudei de número. Me faz um Pix?" |
| 0:03 a 0:08 | 2.261.055 | Em 2025, o Brasil teve mais de 2 milhões de estelionatos. |
| 0:08 a 0:11 | Depois do Pix | E depois do Pix, quase nunca tem volta. |
| 0:11 a 0:14 | Capa | Eu sou a Anny, e criei o Confere Aí. |
| 0:14 a 0:17 | Demonstração: colar | A pessoa cola a mensagem e toca em Conferir. |
| 0:17 a 0:21 | Demonstração: resultado | Em um segundo: isso parece golpe. E o que fazer agora. |
| 0:21 a 0:26 | Demonstração: WhatsApp | Um toque avisa a família no WhatsApp, sem o link perigoso. |
| 0:26 a 0:30 | Privacidade | Tudo roda no celular: sem servidor, e até sem internet. |
| 0:30 a 0:37 | Encerramento | Segurança pública também é proteger o Pix da vó. Confere Aí. Confere antes do Pix. |

## Como o vídeo foi feito

O texto da coluna "Fala" foi gerado de uma vez na ElevenLabs. Cada frase foi separada nas pausas do áudio e colocada no começo da sua cena, e a trilha abaixa sozinha enquanto a voz fala (cerca de 18 dB abaixo da fala). O áudio final ficou em -14,8 LUFS, nível próximo ao recomendado para vídeo na internet.

As telas do site são capturas reais da versão entregue, com o exemplo fictício "Falso filho pedindo Pix". A conversa do golpe, o cartão de Pix e a conversa com a Ana são ilustrações feitas para o vídeo, com dados fictícios. A edição seguiu as diretrizes do projeto de código aberto Cinetic (github.com/Leonxlnx/cinetic, licença MIT); nenhuma imagem, som ou trecho do filme de referência foi usado. Os efeitos sonoros também foram gerados por código.
