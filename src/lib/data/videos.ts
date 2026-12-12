import { asset } from '$app/paths';

type StaticFile = Parameters<typeof asset>[0];

export type Category = 'sea' | 'sky' | 'city' | 'mountain' | 'night';

export interface Video {
	slug: string;
	code: string;
	category: Category;
	title: string;
	subtitle: string;
	src: string;
	poster: string;
	year: number;
}

const entries: [slug: string, category: Category, title: string, subtitle: string][] = [
	['low-tide', 'sea', 'Low Tide', 'Salt kept in the sand.'],
	['cloud-shelf', 'sky', 'Cloud Shelf', 'Weather, stacked and filed.'],
	['night-grid', 'city', 'Night Grid', 'Every window keeps its own hours.'],
	['first-snow', 'mountain', 'First Snow', 'The ridge forgets its outline.'],
	['slow-orbit', 'night', 'Slow Orbit', 'Stars, a little out of focus.'],
	['white-water', 'sea', 'White Water', 'The shore never finishes a sentence.'],
	['blue-hour', 'sky', 'Blue Hour', 'The light between two decisions.'],
	['crosswalk', 'city', 'Crosswalk', 'Strangers, in step for a moment.'],
	['high-pass', 'mountain', 'High Pass', 'Thin air, clear thinking.'],
	['neon-rain', 'night', 'Neon Rain', 'Puddles borrowing the signs.'],
	['open-water', 'sea', 'Open Water', 'No edges, only weather.'],
	['contrails', 'sky', 'Contrails', 'Small signatures on a big page.']
];

export const videos: Video[] = entries.map(([slug, category, title, subtitle], i) => ({
	slug,
	code: `RF-${String(i + 1).padStart(2, '0')}`,
	category,
	title,
	subtitle,
	// asset(): GitHub Pages alt klasöründe de doğru yol (/liquid-video-wall/videos/...).
	src: asset(`videos/${slug}.mp4` as StaticFile),
	poster: asset(`videos/${slug}.jpg` as StaticFile),
	year: 2026
}));

export function getVideo(slug: string): Video | undefined {
	return videos.find((v) => v.slug === slug);
}
