export default function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    expand: "M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5",
    collapse: "M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5",
    search: "M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6",
    skills: "M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5",
    arrow: "M5 19 19 5M6 5h13v13",
    grid: "M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
    home: "m3 10 9-7 9 7v11h-6v-7H9v7H3Z",
    back: "M20 12H4m7-7-7 7 7 7",
    play: "M7 4l12 8-12 8Z",
    pause: "M8 5v14M16 5v14",
    previous: "m15 5-7 7 7 7",
    next: "m9 5 7 7-7 7",
    about: "M20 21v-2a7 7 0 0 0-14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
    location: "M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
    calendar: "M4 5h16v15H4ZM8 3v4m8-4v4M4 10h16",
    education: "m2 8 10-5 10 5-10 5ZM6 10v7c4 3 8 3 12 0v-7M22 8v9",
    portfolio: "M3 7h18v14H3ZM8 7V3h8v4M3 12h18M10 12v3h4v-3",
    folder: "M2 6Q2 4 4 4H9l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM2 10h20",
    resume: "M14 2H5v20h14V7ZM14 2v6h5M8 12h8M8 16h8",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
    certificate: "M4 3h16v14H4ZM8 7h8M8 11h3M14 15l-2 7 4-2 4 2-2-7M19 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
    contact: "M3 5h18v14H3ZM3 5l9 8 9-8",
    close: "M5 5l14 14M19 5 5 19",
    copy: "M9 9h12v12H9ZM5 15H3V3h12v2",
    sun: "M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",
    moon: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
    people: "M14 21v-2a4 4 0 0 0-8 0v2M13 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM18 5a3 3 0 0 1 0 6M18 15a4 4 0 0 1 4 4v2",
    chart: "M3 21h18M5 17v-5h3v5M11 17V8h3v9M17 17V3h3v14",
    leaf: "M20 4C10 3 3 8 4 15c1 6 10 7 14 0 2-4 2-8 2-11ZM5 20 16 9",
    web: "M3 4h18v16H3ZM3 9h18M7 6.5h.01M11 6.5h.01",
    cart: "M2 3h3l3 13h11l3-9H6M9 20h.01M18 20h.01",
    star: "m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L10 14.2 5 9.3l6.9-1Z",
    fork: "M6 3v4a3 3 0 0 0 3 3h7a3 3 0 0 1 3 3v4M6 17v4M3 4a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM16 18a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM3 19a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z",
  };
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
