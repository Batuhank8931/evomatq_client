import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate } from "react-router-dom";
import API from "../utils/utilRequest";
import SettingModal from "../modals/settings_modal";
import SelectedSlot from "../modals/selected_slot_modal";

function AutoShelves() {
  const navigate = useNavigate();
  const [racks, setRacks] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null); // For modal
  const [showModal, setShowModal] = useState(false);
  const [rackId, setRackId] = useState(false);

  const handleOpen = (rack) => {
    setRackId(rack);
    setShowModal(true);
  };

  const handleClose = () => setShowModal(false);


  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await API.rack_data();

        const allSlots = response.data;

        const racks = allSlots.reduce((acc, item) => {
          if (!acc[item.rack]) acc[item.rack] = {};
          if (!acc[item.rack][item.level]) acc[item.rack][item.level] = [];
          acc[item.rack][item.level].push(item);
          return acc;
        }, {});

        setRacks(racks);
      } catch (error) {
        console.error("Error getting data:", error);
      }
    };

    fetchData();
  }, []);

  // Filtered rack keys
  const filteredRackKeys = Object.keys(racks).filter((rack) =>
    rack.toLowerCase().includes(searchTerm.toLowerCase())
  );


  const handleSave = async (slot) => {
    try {
      const payload = {
        product_code: slot.product_code,
        description: slot.description,
        standard: slot.standard,
        rfid: slot.rfid || null,

        ...(slot.unit_weight_gram != null &&
          slot.unit_weight_gram !== "" &&
          Number(slot.unit_weight_gram) !== 0 &&
          !Number.isNaN(Number(slot.unit_weight_gram)) && {
          unit_weight_gram: Number(slot.unit_weight_gram),
        }),
      };


      await API.update_rack(slot.id, payload);
      alert(`Tray ${slot.id} updated successfully ✅`);

      // 🔄 Refresh table
      await fetchRacks();
    } catch (error) {
      console.error("Error updating rack:", error);
      alert("❌ Error updating rack slot. Check console for details.");
    }
  };

  // useEffect
  useEffect(() => {
    fetchRacks();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchRacks();
    }, 5000);

    return () => clearInterval(interval);
  }, []);


  const fetchRacks = async () => {
    try {
      const response = await API.rack_data();
      const allSlots = response.data;

      const racksData = allSlots.reduce((acc, item) => {
        if (!acc[item.rack]) acc[item.rack] = {};
        if (!acc[item.rack][item.level]) acc[item.rack][item.level] = [];
        acc[item.rack][item.level].push(item);
        return acc;
      }, {});

      setRacks(racksData);
    } catch (error) {
      console.error("Error getting data:", error);
    }
  };

  return (
    <div className="container my-4">
      {/* 🔍 Search input */}
      <div className="mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Search rack..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="row g-3">
        {filteredRackKeys.length === 0 ? (
          <div className="text-muted text-center py-5">No racks found.</div>
        ) : (
          filteredRackKeys.map((rack) => (
            <div key={rack} className="col-12">
              <div className="rack-container shadow-sm border-0 rounded-3">
                <div className="rack-header d-flex justify-content-between align-items-center p-3 border-bottom">
                  <h5 className="fw-bold mb-0">Rack {rack}</h5>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => handleOpen(rack)} // ✅ arrow function ile çağır
                  >
                    Settings
                  </button>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => navigate(`/rackdetail/${rack}`)}
                  >
                    Manage
                  </button>
                </div>

                <div className="rack-body p-3">
                  {Object.keys(racks[rack]).map((level) => (
                    <div key={level} className="rack-level mb-3">
                      <div className="rack-level-header fw-semibold mb-2">
                        Level {level}
                      </div>

                      <div className="rack-drawers d-flex flex-wrap gap-2">
                        {racks[rack][level].map((slot) => (
                          <button
                            key={slot.id}
                            className="drawer text-center flex-grow-1 p-2 rounded position-relative border-0"
                            style={{ backgroundColor: slot.color, color: "black" }}
                            onClick={() => setSelectedSlot(slot)}
                          >
                            <div className="fw-bold small">{slot.product_code}</div>

                            <div style={{ fontSize: "0.75rem", color: "black" }}>
                              {slot.quantity} pcs
                            </div>
                            {slot.unit_weight_gram === null && (
                              <div
                                role="button"
                                className="position-absolute top-0 end-0 m-1 btn btn-warning btn-sm rounded-circle p-0"
                                style={{ width: "18px", height: "18px", fontSize: "12px" }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  alert("UNDEFINED PRODUCT");
                                }}
                              >
                                !
                              </div>
                            )}

                          </button>
                        ))}
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedSlot && (
        <SelectedSlot
          selectedSlot={selectedSlot}
          setSelectedSlot={setSelectedSlot}
          handleSave={handleSave}
        />

      )}

      {/* Modal */}
      <SettingModal
        show={showModal}
        handleClose={handleClose}
        rack={rackId} // Rack ID veya adı buradan geçiyor
      />

    </div>
  );
}

export default AutoShelves;
