/**
 * Component: AreaSelect
 * Dropdown untuk memilih area parkir dengan display kapasitas
 * File: frontend/components/AreaSelect.jsx
 * 
 * Usage:
 * <AreaSelect 
 *   value={formData.area}
 *   areas={areas}
 *   loading={loadingAreas}
 *   onChange={(e) => setFormData({...formData, area: e.target.value})}
 * />
 */

'use client';

export default function AreaSelect({ value, areas = [], loading = false, onChange, error = null }) {
  return (
    <div className="space-y-2">
      {/* Label */}
      <label className="block text-sm font-medium text-gray-700">
        🅿️ Area Parkir
      </label>

      {/* Loading State */}
      {loading ? (
        <div className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100 text-gray-500 flex items-center gap-2">
          <span className="animate-spin">⏳</span>
          Memuat area parkir...
        </div>
      ) : (
        /* Dropdown */
        <select
          value={value}
          onChange={onChange}
          className={`
            w-full px-4 py-2 rounded-lg border-2 transition
            focus:outline-none focus:ring-2 focus:ring-green-500
            ${error ? 'border-red-500' : 'border-gray-300'}
            ${value ? 'bg-green-50' : 'bg-white'}
          `}
          required
        >
          <option value="">-- Pilih Area Parkir --</option>
          {areas.length > 0 ? (
            areas.map((area) => {
              const isDisabled = area.tersedia <= 0;
              const occupancy = area.kapasitas - area.tersedia;
              const occupancyPercent = Math.round((occupancy / area.kapasitas) * 100);
              
              return (
                <option
                  key={area.id_area}
                  value={area.id_area}
                  disabled={isDisabled}
                >
                  {area.nama_area} - Sisa {area.tersedia}/{area.kapasitas} 
                  {isDisabled && ' [PENUH]'}
                  {!isDisabled && occupancyPercent >= 80 && ' [HAMPIR PENUH]'}
                </option>
              );
            })
          ) : (
            <option disabled>Tidak ada area yang tersedia</option>
          )}
        </select>
      )}

      {/* Error Message */}
      {error && (
        <p className="text-red-500 text-sm font-medium">{error}</p>
      )}

      {/* Info Area Terpilih */}
      {value && !loading && areas.length > 0 && (
        (() => {
          const selectedArea = areas.find(a => a.id_area === parseInt(value));
          if (!selectedArea) return null;

          const occupancy = selectedArea.kapasitas - selectedArea.tersedia;
          const occupancyPercent = Math.round((occupancy / selectedArea.kapasitas) * 100);
          const isFull = selectedArea.tersedia <= 0;
          const isAlmostFull = selectedArea.tersedia <= 3 && !isFull;

          return (
            <div className="mt-3 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg space-y-2">
              {/* Area Name & Slot Info */}
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-800">Area: {selectedArea.nama_area}</span>
                <div className="text-right">
                  <div className="text-sm text-gray-600">
                    Slot: <span className="font-bold text-gray-900">{selectedArea.tersedia}/{selectedArea.kapasitas}</span>
                  </div>
                  <div className="text-xs text-gray-500">({occupancy} terpakai)</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className={`h-2.5 rounded-full transition-all ${
                    occupancyPercent >= 100 ? 'bg-red-600' :
                    occupancyPercent >= 80 ? 'bg-orange-500' :
                    occupancyPercent >= 50 ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(occupancyPercent, 100)}%` }}
                ></div>
              </div>

              {/* Status Messages */}
              {isFull && (
                <div className="flex items-center gap-2 text-red-600 font-bold text-sm bg-red-50 p-2 rounded">
                  <span>❌</span>
                  <span>Area ini PENUH - Pilih area lain</span>
                </div>
              )}
              
              {isAlmostFull && (
                <div className="flex items-center gap-2 text-orange-600 font-bold text-sm bg-orange-50 p-2 rounded">
                  <span>⚠️</span>
                  <span>Area hampir penuh - Hanya {selectedArea.tersedia} slot tersisa</span>
                </div>
              )}

              {!isFull && !isAlmostFull && (
                <div className="flex items-center gap-2 text-green-600 text-sm bg-green-50 p-2 rounded">
                  <span>✅</span>
                  <span>Area ini siap untuk kendaraan masuk</span>
                </div>
              )}

              {/* Occupancy Percentage */}
              <div className="text-xs text-gray-600 text-center">
                Occupancy: <span className="font-bold">{occupancyPercent}%</span>
              </div>
            </div>
          );
        })()}
      )}
    </div>
  );
}


/**
 * CONTOH USAGE di halaman transaksi:
 * 
 * import AreaSelect from '@/components/AreaSelect';
 * 
 * export default function TransaksiPage() {
 *   const [areas, setAreas] = useState([]);
 *   const [loadingAreas, setLoadingAreas] = useState(true);
 *   const [formData, setFormData] = useState({ ... });
 *   const [areaError, setAreaError] = useState('');
 * 
 *   useEffect(() => {
 *     fetchAreas();
 *   }, []);
 * 
 *   const handleSubmit = (e) => {
 *     e.preventDefault();
 *     
 *     // Validasi area
 *     if (!formData.area) {
 *       setAreaError('Pilih area parkir');
 *       return;
 *     }
 * 
 *     const selectedArea = areas.find(a => a.id_area === parseInt(formData.area));
 *     if (selectedArea?.tersedia <= 0) {
 *       setAreaError(`Area ${selectedArea.nama_area} sudah penuh`);
 *       return;
 *     }
 * 
 *     setAreaError('');
 *     // Submit form
 *   };
 * 
 *   return (
 *     <form onSubmit={handleSubmit}>
 *       <AreaSelect 
 *         value={formData.area}
 *         areas={areas}
 *         loading={loadingAreas}
 *         onChange={(e) => {
 *           setFormData({...formData, area: e.target.value});
 *           setAreaError('');
 *         }}
 *         error={areaError}
 *       />
 *       
 *       <button type="submit">
 *         Submit
 *       </button>
 *     </form>
 *   );
 * }
 */
