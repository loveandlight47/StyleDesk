const paths: Record<string, string> = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  bag: 'M4 8h16l-1 13H5L4 8z M8 8V6a4 4 0 0 1 8 0v2',
  users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
  calendar: 'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18',
  box: 'M12 3l9 5-9 5-9-5 9-5z M3 8v9l9 5 9-5V8 M12 13v9',
  wallet: 'M3 6h16v14H3z M3 6l14-3v3 M15 11h6v5h-6z',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  chart: 'M4 3v18h17 M8 16v-5 M13 16V7 M18 16v-3',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z',
  card: 'M3 5h18v14H3z M3 10h18 M7 15h4',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  arrow: 'M4 12h15 M14 7l5 5-5 5',
  shop: 'M3 9l2-6h14l2 6 M4 10v11h16V10 M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0 M9 21v-7h6v7',
  spark: 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
}

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name] ?? paths.spark} /></svg>
}
