export default function Header() {
  return (
    <div className="flex flex-col gap-4 w-full text-black">
      <div className="font-bold text-4xl leading-none tracking-tight font-sans">
        <p>Hiking Pace</p>
        <p>Planner</p>
      </div>
      <p className="text-base font-medium tracking-tight font-sans text-gray-900">
        Build a realistic schedule, then log actual arrival times to see if you're ahead or behind at any moment on trail.
      </p>
    </div>
  );
}

