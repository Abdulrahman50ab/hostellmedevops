export default function FaqPage() {
  const items = [
    ["What is HostellMe?", "HostellMe helps students find verified hostels, rooms, and flats in Lahore."],
    ["Are listings verified?", "Public listings are shown only after on-site verification and an active badge."],
    ["How do I contact an owner?", "Open a hostel and use Call Now, WhatsApp, or Contact Owner after student login."],
    ["Can I save hostels?", "Yes. Login as a student and tap the heart icon on a listing."],
  ];
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">FAQ</h1>
        {items.map(([question, answer]) => (
          <article key={question} className="bg-white rounded-xl border p-5">
            <h2 className="text-lg font-semibold text-gray-900">{question}</h2>
            <p className="text-gray-600 mt-2">{answer}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
