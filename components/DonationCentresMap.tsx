// this tells Next.js to run the code in the browser instead of the server
// since maps need browser features like clicking and zooming
'use client';

import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMap } from 'react-leaflet';
import { useEffect, useState, useMemo, useCallback } from 'react';
import L from 'leaflet'; // Leaflet library for creating custom markers
import 'leaflet/dist/leaflet.css';
import { getLocation } from '@/lib/getLocation';
import { calculateDistance } from '@/lib/utils';
import { Search, X, Filter, MapPin, Navigation } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

// Fix for default marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon.src,
  shadowUrl: iconShadow.src,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

const UserIcon = L.icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="8" fill="#ef4444" stroke="white" stroke-width="3"/>
      <circle cx="12" cy="12" r="3" fill="white"/>
    </svg>
  `),
  shadowUrl: iconShadow.src,
  iconSize: [36, 36],
  iconAnchor: [16, 16]
});

const sgBounds: [[number, number], [number, number]] = [
  [1.1, 103.5],
  [1.5, 104.2]
];

// Type definitions
interface DonationCentreProperties {
  OBJECTID: number;
  NAME: string;
  ACCEPTEDITEMS: string;
  DESCRIPTION: string;
  REUSETYPE: string;
  FULLADDRESS: string;
  BLOCK: string;
  STREETNAME: string;
  BUILDINGNAME: string | null;
  POSTCODE: string;
  INC_CRC: string;
  FMEL_UPD_D: string;
}

interface DonationCentreFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: DonationCentreProperties;
}

interface DonationCentresGeoJSON {
  type: 'FeatureCollection';
  name: string;
  features: DonationCentreFeature[];
}

interface DonationCentreWithDistance extends DonationCentreFeature {
  distance?: number;
}

export default function DonationCentersMap() {
  const [geojson, setGeojson] = useState<DonationCentresGeoJSON | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedAccepts, setSelectedAccepts] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [hasFlownToUser, setHasFlownToUser] = useState(false);
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);
  const { location: userLocation, error: locationError, loading: locationLoading } = getLocation();

  // Extract unique reuse types from the data
  const reuseTypes = useMemo(() => {
    if (!geojson) return [];
    const types = new Set<string>();
    geojson.features.forEach(feature => {
      const type = feature.properties.REUSETYPE;
      // Split by common separators and add each type
      type.split(/[,/&]/).forEach(t => types.add(t.trim()));
    });
    return Array.from(types).sort();
  }, [geojson]);

  // Extract unique accepted items from the data
  const acceptedItems = useMemo(() => {
    if (!geojson) return [];
    const items = new Set<string>();
    geojson.features.forEach(feature => {
      const acceptedItemsStr = feature.properties.ACCEPTEDITEMS;
      // Split by common separators and add each item
      acceptedItemsStr.split(/[,/&;]/).forEach(item => {
        const trimmed = item.trim();
        if (trimmed) items.add(trimmed);
      });
    });
    return Array.from(items).sort();
  }, [geojson]);

  useEffect(() => {
    fetch('/data/donation_centres.geojson')
      .then(response => response.json())
      .then(data => {
        setGeojson(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error loading donation centres:', error);
        setLoading(false);
      });
  }, []);

  // Calculate distances with sort centres
  const centresWithDistance = useMemo(() => {
    if (!geojson || !userLocation) return geojson?.features || [];

    const featuresWithDistance: DonationCentreWithDistance[] = geojson.features.map(feature => {
      const [lon, lat] = feature.geometry.coordinates;
      const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        lat,
        lon
      );

      return {
        ...feature,
        distance
      };
    });

    // Sort by distance
    return featuresWithDistance.sort((a, b) => (a.distance || 0) - (b.distance || 0));
  }, [geojson, userLocation]);

  // Filter centres based on search and type filters
  const filteredCentres = useMemo(() => {
    let centres = userLocation ? centresWithDistance : (geojson?.features || []);

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      centres = centres.filter(centre => 
        centre.properties.NAME.toLowerCase().includes(query) ||
        centre.properties.FULLADDRESS.toLowerCase().includes(query) ||
        centre.properties.ACCEPTEDITEMS.toLowerCase().includes(query) ||
        centre.properties.POSTCODE.includes(query)
      );
    }

    // Apply type filter
    if (selectedTypes.length > 0) {
      centres = centres.filter(centre => 
        selectedTypes.some(type => centre.properties.REUSETYPE.includes(type))
      );
    }

    // Apply accepts filter
    if (selectedAccepts.length > 0) {
      centres = centres.filter(centre => 
        selectedAccepts.some(item => centre.properties.ACCEPTEDITEMS.includes(item))
      );
    }

    return centres;
  }, [centresWithDistance, geojson, userLocation, searchQuery, selectedTypes, selectedAccepts]);

  // Create filtered GeoJSON for display
  const filteredGeoJSON = useMemo(() => {
    if (!geojson) return null;
    return {
      ...geojson,
      features: filteredCentres
    };
  }, [geojson, filteredCentres]);

  const toggleTypeFilter = (type: string) => {
    setSelectedTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const toggleAcceptsFilter = (item: string) => {
    setSelectedAccepts(prev => 
      prev.includes(item) 
        ? prev.filter(i => i !== item)
        : [...prev, item]
    );
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTypes([]);
    setSelectedAccepts([]);
  };

  const handleCentreClick = useCallback((centre: DonationCentreWithDistance) => {
    if (mapInstance) {
      const [lon, lat] = centre.geometry.coordinates;
      mapInstance.flyTo([lat, lon], 16, {
        duration: 1.5
      });
    }
  }, [mapInstance]);

  function MapController({ userLocation, hasFlownToUser, setHasFlownToUser }: { 
    userLocation: { latitude: number; longitude: number } | null;
    hasFlownToUser: boolean;
    setHasFlownToUser: (value: boolean) => void;
  }) {
  const map = useMap();

  useEffect(() => {
    setMapInstance(map);
  }, [map]);

  useEffect(() => {
    if (userLocation && !hasFlownToUser) {
      map.flyTo([userLocation.latitude, userLocation.longitude], 14, {
        duration: 1.5 // Animation duration in seconds
      });
      setHasFlownToUser(true);
    }
  }, [userLocation, map, hasFlownToUser, setHasFlownToUser]);

  return null;
}

  if (loading) {
    return <div className="p-8 text-center">Loading map data...</div>;
  }

  return (
    <div className="w-full min-h-screen p-2 sm:p-4">
      <div className="mb-4">
        <h1 className="text-xl sm:text-2xl font-bold">Donation Centres in Singapore</h1>
        <p className="text-sm sm:text-base text-gray-600">
          {filteredCentres.length} of {geojson?.features?.length || 0} centres
          {searchQuery || selectedTypes.length > 0 || selectedAccepts.length > 0 ? ' (filtered)' : ''}
        </p>
      </div>

      {/* Search and Filter Controls */}
      <div className="mb-4 space-y-3">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="Search by name, address, accepted items, or postcode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-10"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter Toggle and Clear Button */}
        <div className="flex gap-2 items-center">
          <Button
            onClick={() => setShowFilters(!showFilters)}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            Filters
            {(selectedTypes.length > 0 || selectedAccepts.length > 0) && (
              <Badge variant="secondary" className="ml-1">
                {selectedTypes.length + selectedAccepts.length}
              </Badge>
            )}
          </Button>
          
          {(searchQuery || selectedTypes.length > 0 || selectedAccepts.length > 0) && (
            <Button
              onClick={clearFilters}
              variant="ghost"
              size="sm"
              className="flex items-center gap-1"
            >
              <X className="h-4 w-4" />
              Clear All
            </Button>
          )}
        </div>

        {/* Type Filters */}
        {showFilters && (
          <div className="p-4 bg-white rounded-lg border shadow-sm space-y-4">
            <div>
              <h3 className="font-semibold mb-2 text-sm">Filter by Centre Type:</h3>
              <div className="flex flex-wrap gap-2">
                {reuseTypes.map(type => (
                  <Badge
                    key={type}
                    variant={selectedTypes.includes(type) ? "default" : "outline"}
                    className="cursor-pointer hover:brightness-90 transition-all"
                    onClick={() => toggleTypeFilter(type)}
                  >
                    {type}
                    {selectedTypes.includes(type) && (
                      <X className="ml-1 h-3 w-3" />
                    )}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2 text-sm">Filter by Accepted Items:</h3>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                {acceptedItems.map(item => (
                  <Badge
                    key={item}
                    variant={selectedAccepts.includes(item) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => toggleAcceptsFilter(item)}
                  >
                    {item}
                    {selectedAccepts.includes(item) && (
                      <X className="ml-1 h-3 w-3" />
                    )}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="flex flex-col lg:flex-row gap-4 h-[500px] sm:h-[600px] lg:h-[80vh]">
        {/* Map Container */}
        <div className="flex-1 order-2 lg:order-1 h-1/2 lg:h-full">
          <MapContainer 
            center={[1.3521, 103.8198]}
            zoom={12}
            maxBoundsViscosity={1.0}
            maxBounds={sgBounds}
            style={{ height: '100%', width: '100%', borderRadius: '8px' }}
          >
            <MapController 
              userLocation={userLocation} 
              hasFlownToUser={hasFlownToUser}
              setHasFlownToUser={setHasFlownToUser}
            />
            <TileLayer
                url="https://www.onemap.gov.sg/maps/tiles/Default/{z}/{x}/{y}.png"
                attribution='<img src="https://www.onemap.gov.sg/web-assets/images/logo/om_logo.png" style="height:20px;width:20px;"/>&nbsp;<a href="https://www.onemap.gov.sg/" target="_blank" rel="noopener noreferrer">OneMap</a>&nbsp;&copy;&nbsp;contributors&nbsp;&#124;&nbsp;<a href="https://www.sla.gov.sg/" target="_blank" rel="noopener noreferrer">Singapore Land Authority</a>'
                maxZoom={19}
                minZoom={11}
            />

            {userLocation && (
              <Marker 
                position={[userLocation.latitude, userLocation.longitude]}
                icon={UserIcon}
              >
                <Popup>
                  <div>
                    <strong>You are here</strong>
                  </div>
                </Popup>
              </Marker>
            )}
          
          {filteredGeoJSON && (
            <GeoJSON 
              key={JSON.stringify(filteredCentres.map(f => f.properties.OBJECTID))} // Force re-render when filtered
              data={filteredGeoJSON}
              onEachFeature={(feature: any, layer: any) => {
                const { 
                  NAME, 
                  ACCEPTEDITEMS, 
                  DESCRIPTION, 
                  REUSETYPE,
                  FULLADDRESS, 
                  POSTCODE 
                } = feature.properties;
                
                layer.bindPopup(`
                  <div style="max-width: 300px;">
                    <h3 style="font-weight: bold; font-size: 16px; margin-bottom: 8px;">
                      ${NAME}
                    </h3>
                    <p style="margin: 4px 0;">
                      <strong>Address:</strong><br/>
                      ${FULLADDRESS}<br/>
                      Singapore ${POSTCODE}
                    </p>
                    <p style="margin: 4px 0;">
                      <strong>Type:</strong> ${REUSETYPE}
                    </p>
                    <p style="margin: 4px 0;">
                      <strong>Accepts:</strong><br/>
                      ${ACCEPTEDITEMS}
                    </p>
                    <p style="margin: 8px 0; font-size: 14px; color: #666;">
                      ${DESCRIPTION}
                  </div>
                `, {
                  maxWidth: 350
                });
              }}
              pointToLayer={(feature: any, latlng: any) => {
                const type = feature.properties.REUSETYPE;
                let markerColor = '#3b82f6';
                
                if (type.includes('Donate')) markerColor = '#10b981';
                if (type.includes('Resell')) markerColor = '#f59e0b';
                if (type.includes('Repair')) markerColor = '#8b5cf6';
                
                return L.circleMarker(latlng, {
                  radius: 8,
                  fillColor: markerColor,
                  color: '#fff',
                  weight: 2,
                  opacity: 1,
                  fillOpacity: 0.9
                });
              }}
            />
          )}
        </MapContainer>
        </div>

        {/* Nearest Centres Sidebar */}
        {(locationLoading || !userLocation) && (
          <div className="w-full lg:w-80 order-1 lg:order-2 bg-white rounded-lg shadow p-4 flex flex-col items-center justify-center h-1/2 lg:h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600 text-sm text-center">
              {locationLoading ? 'Getting your location...' : 'Waiting for location access...'}
            </p>
          </div>
        )}
        
        {userLocation && filteredCentres.length > 0 && (
          <div className="w-full lg:w-80 order-1 lg:order-2 flex flex-col h-[500px] sm:h-[600px] lg:h-full">
            {/* Header */}
            <div className="flex-shrink-0 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-4 mb-1">
              <div className="flex items-center gap-2 text-white">
                <Navigation className="h-5 w-5" />
                <div>
                  <h2 className="text-lg font-bold">Nearest Locations</h2>
                  <p className="text-xs text-blue-100 mt-0.5">
                    {searchQuery || selectedTypes.length > 0 || selectedAccepts.length > 0 ? 'Filtered results' : 'Closest to you'}
                  </p>
                </div>
              </div>
            </div>

            {/* Scrollable Location Cards */}
            <ScrollArea className="flex-1 h-0">
              <div className="space-y-3 pr-4 pb-4">
                {filteredCentres.slice(0, 5).map((centre: DonationCentreWithDistance, index: number) => (
                  <div 
                    key={centre.properties.OBJECTID} 
                    className="group bg-white rounded-xl border-2 border-gray-100 p-4 cursor-pointer hover:border-blue-400 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                    onClick={() => handleCentreClick(centre)}
                  >
                    {/* Distance Badge */}
                    {centre.distance && (
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 bg-blue-50 px-3 py-1.5 rounded-full">
                          <span className="text-md   font-bold text-blue-600">#{index + 1}</span>
                          <div className="w-px h-4 bg-blue-200"></div>
                          <Navigation className="h-3.5 w-3.5 text-blue-600" />
                          <span className="text-sm font-semibold text-blue-600">
                            {centre.distance.toFixed(1)} km
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Title */}
                    <h3 className="text-base font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {centre.properties.NAME}
                    </h3>

                    {/* Address */}
                    <div className="flex items-start gap-2 text-xs text-gray-600 mb-3 bg-gray-50 p-2 rounded-lg">
                      <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5 text-gray-400" />
                      <span className="line-clamp-2 leading-relaxed">{centre.properties.FULLADDRESS}</span>
                    </div>
                    
                    {/* Type badges */}
                    <div className="flex flex-wrap gap-1.5">
                      {centre.properties.REUSETYPE.split(/[,/&]/).slice(0, 2).map((type, i) => (
                        <span 
                          key={i} 
                          className="inline-flex items-center px-2 py-1 rounded-md bg-purple-50 text-purple-700 text-xs font-medium border border-purple-200"
                        >
                          {type.trim()}
                        </span>
                      ))}
                      {centre.properties.REUSETYPE.split(/[,/&]/).length > 2 && (
                        <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-gray-600 text-xs font-medium">
                          +{centre.properties.REUSETYPE.split(/[,/&]/).length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {/* Footer */}
                {filteredCentres.length > 5 && (
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border-2 border-dashed border-gray-300 p-3 text-center">
                    <p className="text-xs font-medium text-gray-600">
                      +{filteredCentres.length - 5} more centres available
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Click on map markers to see all</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        )}

        {userLocation && filteredCentres.length === 0 && !loading && (
          <div className="w-full lg:w-80 order-1 lg:order-2 bg-white rounded-lg shadow p-4 flex flex-col items-center justify-center h-1/2 lg:h-full">
            <p className="text-gray-600 text-sm text-center">
              No centres found matching your filters.
            </p>
          </div>
        )}
      </div>
  </div>
  );
}