import { useEffect, useRef, useState } from "react";

import CardPhotoUpload from "./CardPhotoUpload";

function InventoryTable({ records, onUploadPhoto }) {
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [highlightedCardId, setHighlightedCardId] = useState(null);
  const closeButton = useRef(null);
  const highlightedRow = useRef(null);
  const returnToCard = useRef(false);
  const rows = records.map((record) => {
    const attachment = record.fields.Attachment?.[0];
    const thumbnailUrl =
      attachment?.thumbnails?.large?.url ||
      attachment?.url ||
      attachment?.thumbnails?.small?.url;

    return {
      record,
      thumbnailUrl,
      fullImageUrl: attachment?.url || thumbnailUrl,
      description: record.fields.Desc ?? "-",
    };
  });
  const photos = rows.filter((row) => row.fullImageUrl);
  const selectedIndex = photos.findIndex(({ record }) => record.id === selectedCardId);
  const selectedCard = photos[selectedIndex];
  const isOpen = Boolean(selectedCard);

  useEffect(() => {
    if (!isOpen) return undefined;

    const opener = document.activeElement;
    closeButton.current.focus();
    document.body.classList.add("modal-open");

    return () => {
      document.body.classList.remove("modal-open");
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen || !returnToCard.current) return;

    returnToCard.current = false;

    const row = highlightedRow.current;
    row?.scrollIntoView({ block: "nearest", inline: "nearest" });
    row?.querySelector(".card-image-button")?.focus({ preventScroll: true });
  }, [isOpen, highlightedCardId]);

  function closeViewer() {
    returnToCard.current = true;
    setHighlightedCardId(selectedCardId);
    setSelectedCardId(null);
  }

  function movePhoto(offset) {
    const nextCard = photos[selectedIndex + offset];
    if (nextCard) setSelectedCardId(nextCard.record.id);
  }

  function handleViewerKey(event) {
    if (event.key === "Escape") closeViewer();
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      movePhoto(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  return (
    <>
      <div className="inventory-table-wrapper">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Card</th>
              <th>Description</th>
              <th>Land</th>
              <th>Status</th>
              <th>Quantity</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ record, thumbnailUrl, description }) => {
              const isHighlighted = record.id === highlightedCardId;
              return (
                <tr
                  key={record.id}
                  onClick={() => setHighlightedCardId(record.id)}
                  className={isHighlighted ? "highlighted-card" : undefined}
                  ref={isHighlighted ? highlightedRow : undefined}
                >
                  <td data-label="Image" className="image-cell">
                    {thumbnailUrl ? (
                      <button
                        className="card-image-button"
                        type="button"
                        onClick={() => setSelectedCardId(record.id)}
                        aria-label={`View larger image of ${description}`}
                      >
                        <img
                          className="card-thumbnail"
                          src={thumbnailUrl}
                          alt={description}
                        />
                      </button>
                    ) : (
                      <CardPhotoUpload description={description} onUpload={(photo) => onUploadPhoto(record.id, photo)} />
                    )}
                  </td>
                  <td data-label="Card" className="short-field">
                    #{record.fields["Card Number"] ?? "-"}
                  </td>
                  <td data-label="Description" className="description-cell">
                    {description}
                  </td>
                  <td data-label="Land" className="short-field">
                    {record.fields.Land ?? "-"}
                  </td>
                  <td data-label="Status" className="short-field">
                    {record.fields.Status ?? "-"}
                  </td>
                  <td data-label="Quantity" className="short-field">
                    {record.fields.Qty ?? 0}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selectedCard && (
        <div
          className="image-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged Book Bug card"
          onKeyDown={handleViewerKey}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeViewer();
          }}
        >
          <button
            className="modal-close"
            ref={closeButton}
            type="button"
            onClick={closeViewer}
            aria-label="Close enlarged image"
          >
            ×
          </button>
          <button
            className="modal-photo-arrow modal-photo-previous"
            type="button"
            aria-label="Previous card"
            aria-disabled={selectedIndex === 0}
            onClick={() => movePhoto(-1)}
          >
            ‹
          </button>
          <img
            className="modal-card-image"
            src={selectedCard.fullImageUrl}
            alt={selectedCard.description}
          />
          <button
            className="modal-photo-arrow modal-photo-next"
            type="button"
            aria-label="Next card"
            aria-disabled={selectedIndex === photos.length - 1}
            onClick={() => movePhoto(1)}
          >
            ›
          </button>
        </div>
      )}
    </>
  );
}

export default InventoryTable;
