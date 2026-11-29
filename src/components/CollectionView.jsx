import { useState } from "react";
import InventoryTable from "./InventoryTable";

function CollectionView({ selectedChild, records, inventory, onUploadPhoto, loadingCollection, error }) {
  const [status, setStatus] = useState("collected");
  const [search, setSearch] = useState("");
  const collectedIds = new Set(records.map((record) => record.id));
  const uncollected = inventory
    .filter((record) => !collectedIds.has(record.id))
    .map((record) => ({
      ...record,
      fields: { ...record.fields, Status: "Uncollected", Qty: 0 },
    }))
    .sort((a, b) => a.fields["Card Number"] - b.fields["Card Number"]);

  const query = search.trim().toLowerCase();
  const numberQuery = /^#?\d+$/.test(query);
  const visibleRecords = (status === "collected" ? records : uncollected).filter(
    ({ fields }) => {
      if (numberQuery) {
        return String(fields["Card Number"] ?? "").startsWith(
          String(Number(query.replace("#", "")))
        );
      }

      return [fields.Desc, fields.Land].some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );
    }
  );

  return (
    <>
      {selectedChild && (
        <section className="collection-header">
          <h2>{selectedChild.name}'s Collection</h2>
          {!loadingCollection && !error && (
            <p><strong>{records.length}</strong> Book Bugs collected</p>
          )}
        </section>
      )}

      {loadingCollection ? (
        <p className="collection-message">Loading collection...</p>
      ) : error ? (
        <p className="collection-message error-message">{error}</p>
      ) : (
        <>
          <div className="collection-controls">
            <label>
              Status
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="collected">Collected ({records.length})</option>
                <option value="uncollected">Uncollected ({uncollected.length})</option>
              </select>
            </label>
            <label>
              Search cards
              <input
                type="search"
                placeholder="Name, card number or land"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>
          {visibleRecords.length > 0 ? (
            <InventoryTable records={visibleRecords} onUploadPhoto={onUploadPhoto} />
          ) : (
            <p className="collection-message" role="status">
              {query ? "No matching cards." : `No ${status} cards.`}
            </p>
          )}
        </>
      )}
    </>
  );
}

export default CollectionView;
