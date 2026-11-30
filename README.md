# App do Aluno — notificação de prazos pendentes

Rotina semanal de engajamento para o **App do Aluno 2.0**: lembra alunos de graduação EAD com dias sem acesso sobre atividades que vencem na semana.

## História (TESTI-046)

> Como aluno de graduação EAD no 1º semestre  
> Quero receber uma notificação no app lembrando das atividades que vencem na semana quando estiver sem acessar  
> Para que eu não perca prazos e consiga reduzir o risco de evasão

### Critério de aceite

Dado que sou um aluno com dias sem acesso e atividades vencendo,  
Quando o sistema roda a rotina semanal,  
Então uma notificação é enviada para o meu aplicativo.

## Como funciona

`runWeeklyPendingDeadlineNotifications`:

1. Lista alunos ativos
2. Filtra quem está há `inactiveDays` (padrão: 3) sem acessar o app
3. Consulta o **calendário acadêmico** (porta `AcademicCalendarPort` — depende da tarefa 3.3) por prazos pendentes na semana corrente (segunda–domingo UTC)
4. Envia push via `AppNotificationSender` apenas quando há pelo menos uma atividade

## Uso

```ts
import { runWeeklyPendingDeadlineNotifications } from "./src/index.ts";

await runWeeklyPendingDeadlineNotifications(students, calendar, pushSender);
```

As portas (`StudentAccessRepository`, `AcademicCalendarPort`, `AppNotificationSender`) devem ser ligadas às integrações reais (ERP/LMS e canal de push).

## Desenvolvimento

```bash
npm install
npm test
npm run typecheck
```
