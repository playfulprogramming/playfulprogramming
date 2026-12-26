import type { Event, EventBlock } from "../types";
import { fromDate, parseDate, parseDateTime } from "@internationalized/date";

const eventTimeZone = "America/Los_Angeles";

const inEventTimeZone = (value: string) =>
	parseDateTime(value).toDate(eventTimeZone);

const dateInEventTimeZone = (value: string) =>
	parseDate(value).toDate(eventTimeZone);

const formatMonthDayYear = ({
	year,
	month,
	day,
}: {
	year: number;
	month: number;
	day: number;
}) =>
	`${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}-${year}`;

export const bookClubBlocks = [
	{
		slug: "book-club-09-25-2025",
		starts_at: inEventTimeZone("2025-09-25T14:30"),
		ends_at: inEventTimeZone("2025-09-25T15:30"),
		location_description: "The Perils of Reactivity",
		location_url:
			"https://outbox.matthewphillips.info/archive/perils-of-reactivity",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-10-23-2025",
		starts_at: inEventTimeZone("2025-10-23T16:30"),
		ends_at: inEventTimeZone("2025-10-23T17:30"),
		location_description: "Build Your Own Database",
		location_url: "https://www.nan.fyi/database",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-10-30-2025",
		starts_at: inEventTimeZone("2025-10-30T16:30"),
		ends_at: inEventTimeZone("2025-10-30T17:30"),
		location_description: "An Interactive Guide to TanStack DB",
		location_url: "https://frontendatscale.com/blog/tanstack-db/",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-11-06-2025",
		starts_at: inEventTimeZone("2025-11-06T19:30"),
		ends_at: inEventTimeZone("2025-11-06T20:30"),
		location_description: "Dithering Part 1 — Introduction",
		location_url: "https://visualrambling.space/dithering-part-1/",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-11-20-2025",
		starts_at: inEventTimeZone("2025-11-20T16:30"),
		ends_at: inEventTimeZone("2025-11-20T17:30"),
		location_description: "A pragmatic guide to modern CSS colours - part one",
		location_url:
			"https://piccalil.li/blog/a-pragmatic-guide-to-modern-css-colours-part-one/",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-11-27-2025",
		starts_at: inEventTimeZone("2025-11-27T16:30"),
		ends_at: inEventTimeZone("2025-11-27T17:30"),
		location_description:
			"Unpacking Cloudflare Workers CPU Performance Benchmarks",
		location_url:
			"https://blog.cloudflare.com/unpacking-cloudflare-workers-cpu-performance-benchmarks/",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-12-04-2025",
		starts_at: inEventTimeZone("2025-12-04T16:30"),
		ends_at: inEventTimeZone("2025-12-04T17:30"),
		location_description: "Your URL Is Your State",
		location_url: "https://alfy.blog/2025/10/31/your-url-is-your-state.html",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-01-14-2026",
		starts_at: inEventTimeZone("2026-01-14T16:30"),
		ends_at: inEventTimeZone("2026-01-14T17:30"),
		location_description: "MSW: Docs",
		location_url: "https://mswjs.io/docs/",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-01-21-2026",
		starts_at: inEventTimeZone("2026-01-21T16:30"),
		ends_at: inEventTimeZone("2026-01-21T17:30"),
		location_description: "How to Steal Any React Component",
		location_url: "https://fant.io/react/",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-01-28-2026",
		starts_at: inEventTimeZone("2026-01-28T16:30"),
		ends_at: inEventTimeZone("2026-01-28T17:30"),
		location_description: 'The "You" in CPU: The Basics',
		location_url: "https://cpu.land/the-basics",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-02-04-2026",
		starts_at: inEventTimeZone("2026-02-04T16:30"),
		ends_at: inEventTimeZone("2026-02-04T17:30"),
		location_description: 'The "You" in CPU: Multitasking',
		location_url: "https://cpu.land/slice-dat-time",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-02-11-2026",
		starts_at: inEventTimeZone("2026-02-11T16:30"),
		ends_at: inEventTimeZone("2026-02-11T17:30"),
		location_description: 'The "You" in CPU: Exec',
		location_url: "https://cpu.land/how-to-run-a-program",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-02-18-2026",
		starts_at: inEventTimeZone("2026-02-18T16:30"),
		ends_at: inEventTimeZone("2026-02-18T17:30"),
		location_description: 'The "You" in CPU: Elf',
		location_url: "https://cpu.land/becoming-an-elf-lord",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-02-25-2026",
		starts_at: inEventTimeZone("2026-02-25T16:30"),
		ends_at: inEventTimeZone("2026-02-25T17:30"),
		location_description: 'The "You" in CPU: Paging',
		location_url: "https://cpu.land/the-translator-in-your-computer",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-03-04-2026",
		starts_at: inEventTimeZone("2026-03-04T16:30"),
		ends_at: inEventTimeZone("2026-03-04T17:30"),
		location_description: 'The "You" in CPU: Fork-Exec',
		location_url: "https://cpu.land/lets-talk-about-forks-and-cows",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
	{
		slug: "book-club-04-01-2026",
		starts_at: inEventTimeZone("2026-04-01T16:30"),
		ends_at: inEventTimeZone("2026-04-01T17:30"),
		location_description: "CSS is DOOMed",
		location_url:
			"https://nielsleenheer.com/articles/2026/css-is-doomed-rendering-doom-in-3d-with-css/",
		presenters: [],
		timezone: "America/Los_Angeles",
	},
] satisfies EventBlock[];

for (const _ of new Array(5).fill(0)) {
	const lastEvent = bookClubBlocks.at(-1)!;
	const startsAt = fromDate(lastEvent.starts_at, lastEvent.timezone).add({
		weeks: 1,
	});
	bookClubBlocks.push({
		...lastEvent,
		slug: formatMonthDayYear(startsAt),
		starts_at: startsAt.toDate(),
		ends_at: fromDate(lastEvent.ends_at, lastEvent.timezone)
			.add({ weeks: 1 })
			.toDate(),
		location_description: "Discord",
		location_url: "https://discord.playfulprogramming.com",
	});
}

export const SacramentoBootcampBlocks = [
	{
		slug: "sacramento-bootcamp-2026-01",
		starts_at: dateInEventTimeZone("2026-01-06"),
		ends_at: dateInEventTimeZone("2026-03-24"),
		location_description: "Sacramento, CA",
		timezone: "America/Los_Angeles",
		presenters: [],
	},
] satisfies EventBlock[];

export const Sacramento2027BootcampBlocks = [
	{
		slug: "sacramento-bootcamp-2027-01",
		starts_at: dateInEventTimeZone("2027-01-01"),
		ends_at: dateInEventTimeZone("2027-04-29"),
		location_description: "Sacramento, CA",
		timezone: "America/Los_Angeles",
		presenters: [],
	},
] satisfies EventBlock[];

export const events = [
	{
		slug: "book-club",
		title: "Book Club",
		description:
			"In our book club, every Wednesday we hang out and chat about a topic or a specific article!",
		location_description: "Join our Discord",
		location_url: "https://discord.playfulprogramming.com",
		blocks: bookClubBlocks,
		organizers: [],
		in_person: false,
		is_online: true,
		is_recurring: true,
		has_event_page: true,
	},
	{
		slug: "sacramento-bootcamp",
		title: "Playful Bootcamp 2026",
		description:
			"We are excited to announce our free Web Development Bootcamp!\n" +
			"Beginning in January 2026. Our mission is to empower adult learners with the fundamentals of modern frontend web development. In this 12 week course, we’ll cover HTML, CSS, JavaScript, and React! Taking this course will provide you with both technical knowledge and hands-on practice and prepare you to contribute to real teams and projects!",
		location_description: "",
		location_url: "",
		blocks: SacramentoBootcampBlocks,
		organizers: [],
		in_person: true,
		is_online: true,
		is_recurring: false,
		has_event_page: true,
	},
	{
		slug: "sacramento-bootcamp-2027",
		title: "Playful Sacramento Bootcamp 2027",
		description:
			"We are excited to announce our free Web Development Bootcamp!\n" +
			"Beginning in January 2027. Our mission is to empower adult learners with the fundamentals of modern frontend web development. In this 16 week course, we’ll cover HTML, CSS, JavaScript, and React! Taking this course will provide you with both technical knowledge and hands-on practice and prepare you to contribute to real teams and projects!",
		location_description: "Sacramento, California",
		location_url: "",
		blocks: Sacramento2027BootcampBlocks,
		organizers: [],
		in_person: true,
		is_online: false,
		is_recurring: false,
		has_event_page: true,
		event_banner_src:
			"/custom-content/views/sacramento-bootcamp-2027/tower_bridge.png",
	},
] satisfies Event[];
