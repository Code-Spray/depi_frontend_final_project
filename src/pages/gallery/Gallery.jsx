import React from "react";
import PageHeader from "../../components/PageHeader";
import { getImageUrl } from "../../utils/images";
import "./Gallery.css";

const galleryItems = [
	["الأقصر وأسوان", "photo-1568322445389-f64ac2515020"],
	["واحة سيوة", "photo-1500530855697-b586d89ba3ee"],
	["إسطنبول", "photo-1541432901042-2d8bd64b4a9b"],
	["روما", "photo-1516483638261-f4dbaf036963"],
	["جبال الألب", "photo-1519681393784-d120267933ba"],
	["البحيرات الأوروبية", "photo-1476514525535-07fb3b4ae5f1"],
	["شوارع إيطاليا", "photo-1533105079780-92b9be482077"],
	["مغامرات حول العالم", "photo-1530789253388-582c481c54b0"],
];

export default function Gallery() {
	return (
		<PageHeader title="لحظات من العالم">
			<div className="gallery-grid">
				{galleryItems.map(([title, photo]) => (
					<figure className="gallery-card" key={title}>
						<img src={getImageUrl(photo, 900)} alt={title} loading="lazy" />
						<figcaption>{title}</figcaption>
					</figure>
				))}
			</div>
		</PageHeader>
	);
}
