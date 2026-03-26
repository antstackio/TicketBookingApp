import StartParkingForm from "@/components/StartParkingForm";

export default function NewSessionPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">
        Check In Vehicle
      </h1>
      <StartParkingForm />
    </div>
  );
}
