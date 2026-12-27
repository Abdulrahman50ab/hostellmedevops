import { StudentNav } from "@/components/Shell";

export default function SettingsPage() {
  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Settings</h1>
      <section className="card">
        <p>City: Lahore</p>
        <p>Language: English</p>
        <p>Students use HostellMe free. Owners pay the subscription.</p>
      </section>
      <StudentNav />
    </main>
  );
}
