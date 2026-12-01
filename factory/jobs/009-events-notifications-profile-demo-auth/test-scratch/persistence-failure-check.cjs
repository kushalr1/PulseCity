const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../../..');
const events = fs.readFileSync(path.join(root, 'src/features/events/presentation/events-screen.tsx'), 'utf8');
const inbox = fs.readFileSync(path.join(root, 'src/features/events/presentation/notifications-screen.tsx'), 'utf8');

const checks = [
  ['TC-12', /const saved = await updateState\(\{ eventReminders: \[\.\.\.reminders, record\][\s\S]*?if \(saved\)[\s\S]*?else \{[\s\S]*?cancelEventReminder\(result\.notificationId\)[\s\S]*?No reminder remains scheduled/.test(events), 'scheduled native reminder is cancelled and disclosed when reminder ID persistence fails'],
  ['TC-09', /const saved = await updateState\(\{ eventReminders: reminders\.map[\s\S]*?if \(!saved\)[\s\S]*?await updateState\(\{ eventReminders: reminders \}\)[\s\S]*?setReadSaveError\(true\)/.test(inbox), 'failed read-state write restores unread state and shows feedback'],
  ['TC-03', /const persisted = await updateState\(\{ savedEvents: events, savedEventIds: events\.map[\s\S]*?if \(!persisted\)[\s\S]*?await updateState\(\{ savedEvents: state\.savedEvents, savedEventIds: state\.savedEventIds \}\)[\s\S]*?setEventSaveError\(true\)/.test(inbox), 'failed For-you save write restores prior state and shows feedback'],
];

let failed = 0;
for (const [id, passed, evidence] of checks) {
  const status = passed ? 'PASS' : 'FAIL';
  if (!passed) failed += 1;
  process.stdout.write(`${id} ${status} ${evidence}\n`);
}
process.exitCode = failed ? 1 : 0;
