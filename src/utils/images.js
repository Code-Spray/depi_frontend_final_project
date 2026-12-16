export const photos = [
	"photo-1530789253388-582c481c54b0",
	"photo-1516483638261-f4dbaf036963",
	"photo-1476514525535-07fb3b4ae5f1",
	"photo-1519681393784-d120267933ba",
];

export function getImageUrl(id, width = 900) {
	return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
}
