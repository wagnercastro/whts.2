# Duo

Protótipo em português para duas identidades fictícias. Use apenas dados de teste.

## Teste em uma tela

Abra Duo.html no navegador. Use o código público de teste **123456**. O cadeado, a saída da página e a troca de aba reativam a tela de código. É apenas uma simulação visual, sem autenticação ou proteção dos dados. Digite e envie, depois toque em **Trocar perfil** para responder. Pressione o balão para reagir, responder com uma citação em texto, copiar o texto ou apagar. Uma mensagem recebida fica oculta somente no perfil local até recarregar. Uma resposta guarda sua própria cópia do trecho citado. Em Configurações, escolha uma duração para novos envios. Recarregar restaura os exemplos.

## Teste com duas sessões

Com Node.js 22 ou 24, execute `node server.mjs` na pasta do projeto. Abra cada um dos dois links do terminal em uma janela diferente no mesmo computador. Aguarde a conexão e envie uma mensagem. Os links identificam os perfis e saem da barra de endereço após abrir. Reabra o link original para reconectar após atualizar a página. Ctrl+C encerra o servidor. Sem dependências externas.

## Limites

O servidor escuta apenas em 127.0.0.1. Não publique este servidor na internet. Não há criptografia de ponta a ponta, contas, biometria nem garantia de exclusão segura. Quem copiar um link pode usar o perfil, inclusive em várias sessões. O servidor lê as mensagens e mantém até 100 em memória, limitando as imagens a 6 milhões de caracteres codificados no total e descartando os envios mais antigos primeiro. A sincronização consulta o servidor a cada 1,2 segundo. Uma janela desconectada pode continuar mostrando conteúdo expirado. Reiniciar o processo troca os links e zera o histórico do servidor.

Para uso real entre celulares ainda são necessários transporte HTTPS, autenticação e revogação por dispositivo, criptografia de ponta a ponta com biblioteca auditada, verificação de identidade e revisão de segurança.

## Verificação

Execute `node test.mjs` para testar a API local em uma porta separada. O teste inclui uma espera de 31 segundos para verificar a expiração.
