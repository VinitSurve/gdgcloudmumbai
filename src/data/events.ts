import hack1 from '@/assets/Events/hack1.png';
import ccd1 from '@/assets/Events/ccd1.jpg';
import devfest from '@/assets/Events/22.jpg';
import community from '@/assets/Events/community.jpg';
import img1674 from '@/assets/Events/IMG_1674.jpg';
import img1902 from '@/assets/Events/IMG_1902.jpg';
import type { EventItem } from '@/types/event';

export const events: EventItem[] = [
  {
    id: 'gemini-workshop',
    stationId: 'upcoming-1',
    title: 'Gemini Workshop',
    category: 'Upcoming',
    date: 'Aug 2026',
    description:
      'Hands-on Gemini session focused on prompt design, tooling, and rapid AI prototyping with mentors from GDG Cloud Mumbai.',
    images: [img1674, img1902],
    stats: [
      { label: 'Seats', value: '120' },
      { label: 'Workshops', value: '3' },
    ],
    ctaLabel: 'Register',
    ctaUrl: '#',
  },
  {
    id: 'ai-study-jam',
    stationId: 'upcoming-2',
    title: 'AI Study Jam',
    category: 'Upcoming',
    date: 'Sep 2026',
    description:
      'Peer-led study jam on cloud AI fundamentals, study tracks, and guided labs in a collaborative format.',
    images: [img1902, img1674],
    stats: [
      { label: 'Tracks', value: '4' },
      { label: 'Labs', value: '6' },
    ],
    ctaLabel: 'Reserve Seat',
    ctaUrl: '#',
  },
  {
    id: 'cloud-summit',
    stationId: 'upcoming-3',
    title: 'Cloud Summit',
    category: 'Upcoming',
    date: 'Oct 2026',
    description:
      'Talks and panels on modern cloud architecture, platform engineering, and practical migration stories.',
    images: [hack1, ccd1],
    stats: [
      { label: 'Speakers', value: '12' },
      { label: 'Talks', value: '18' },
    ],
    ctaLabel: 'Get Updates',
    ctaUrl: '#',
  },
  {
    id: 'future-devfest',
    stationId: 'upcoming-4',
    title: 'Future DevFest',
    category: 'Upcoming',
    date: 'Dec 2026',
    description:
      'Flagship festival with multiple tracks, community demos, and leadership fireside sessions.',
    images: [devfest, ccd1],
    stats: [
      { label: 'Tracks', value: '6' },
      { label: 'Attendees', value: '900+' },
    ],
    ctaLabel: 'Notify Me',
    ctaUrl: '#',
  },
  {
    id: 'build-and-grow',
    stationId: 'featured-1',
    title: 'Build and Grow Hackathon',
    category: 'Featured',
    date: 'Jun 2026',
    description:
      'A flagship hackathon focused on building AI-first products with Google Cloud and Gemini tooling.',
    images: [hack1, img1674],
    stats: [
      { label: 'Teams', value: '48' },
      { label: 'Hours', value: '36' },
    ],
    ctaLabel: 'View Highlights',
    ctaUrl: '#',
  },
  {
    id: 'code-the-cloud',
    stationId: 'featured-2',
    title: 'Code the Cloud',
    category: 'Featured',
    date: 'Jul 2026',
    description:
      'An intensive build day on cloud-native patterns, serverless design, and production readiness.',
    images: [img1902, hack1],
    stats: [
      { label: 'Sessions', value: '10' },
      { label: 'Labs', value: '5' },
    ],
    ctaLabel: 'See Recap',
    ctaUrl: '#',
  },
  {
    id: 'cloud-community-day',
    stationId: 'featured-3',
    title: 'Cloud Community Day',
    category: 'Featured',
    date: 'Aug 2026',
    description:
      'GDG Cloud Mumbai brings together cloud builders for a day of keynotes and hands-on learning.',
    images: [ccd1, devfest],
    stats: [
      { label: 'Tracks', value: '5' },
      { label: 'Attendees', value: '700+' },
    ],
    ctaLabel: 'Explore Gallery',
    ctaUrl: '#',
  },
  {
    id: 'devfest-mumbai',
    stationId: 'featured-4',
    title: 'DevFest Mumbai',
    category: 'Featured',
    date: 'Nov 2026',
    description:
      'The biggest developer festival of the year with multi-track content and showcase experiences.',
    images: [devfest, community],
    stats: [
      { label: 'Stages', value: '3' },
      { label: 'Talks', value: '24' },
    ],
    ctaLabel: 'Watch Recap',
    ctaUrl: '#',
  },
  {
    id: 'workshop-series',
    stationId: 'past-1',
    title: 'Workshop Series',
    category: 'Past',
    date: 'Jan 2026',
    description:
      'A set of focused workshops covering cloud security, networking, and AI infrastructure.',
    images: [img1674, img1902],
    stats: [
      { label: 'Workshops', value: '4' },
      { label: 'Attendees', value: '320' },
    ],
    ctaLabel: 'View Recap',
    ctaUrl: '#',
  },
  {
    id: 'study-jam',
    stationId: 'past-2',
    title: 'Study Jam',
    category: 'Past',
    date: 'Feb 2026',
    description:
      'Community-led study sessions focused on certification prep and guided labs.',
    images: [img1902, community],
    stats: [
      { label: 'Labs', value: '8' },
      { label: 'Badges', value: '140' },
    ],
    ctaLabel: 'View Recap',
    ctaUrl: '#',
  },
  {
    id: 'community-meetup',
    stationId: 'past-3',
    title: 'Community Meetup',
    category: 'Past',
    date: 'Mar 2026',
    description:
      'Monthly meetup with lightning talks, project demos, and networking breaks.',
    images: [community, img1674],
    stats: [
      { label: 'Talks', value: '9' },
      { label: 'Attendees', value: '260' },
    ],
    ctaLabel: 'See Photos',
    ctaUrl: '#',
  },
  {
    id: 'archive-events',
    stationId: 'past-4',
    title: 'Archive Events',
    category: 'Past',
    date: '2025 Highlights',
    description:
      'A snapshot of the most impactful meetups, jams, and community builds from last year.',
    images: [devfest, community],
    stats: [
      { label: 'Events', value: '22' },
      { label: 'Cities', value: '3' },
    ],
    ctaLabel: 'Browse Archive',
    ctaUrl: '#',
  },
];
