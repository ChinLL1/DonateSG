"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Navigation, AlertCircle, ExternalLink } from "lucide-react";
import { getLocation } from "@/lib/getLocation";
import { calculateDistance } from "@/lib/utils";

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

interface NearestDonationCentresDialogProps {
  open: boolean;
  onClose: () => void;
  category: string;
  donationName: string;
}

export default function NearestDonationCentresDialog({
  open,
  onClose,
  category,
  donationName,
}: NearestDonationCentresDialogProps) {
  const [geojson, setGeojson] = useState<DonationCentresGeoJSON | null>(null);
  const [loading, setLoading] = useState(true);
  const { location: userLocation, error: locationError, loading: locationLoading } = getLocation();

  useEffect(() => {
    if (open) {
      setLoading(true);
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
    }
  }, [open]);

  // Filter and sort centres by distance and category match
  const filteredCentres = useMemo(() => {
    if (!geojson || !userLocation) return [];

    const categoryLower = category.toLowerCase();
    
    const centresWithDistance: DonationCentreWithDistance[] = geojson.features
      .filter(feature => {
        // Filter by category - check if accepted items includes the category
        const acceptedItems = feature.properties.ACCEPTEDITEMS.toLowerCase();
        return acceptedItems.includes(categoryLower);
      })
      .map(feature => {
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
    return centresWithDistance.sort((a, b) => (a.distance || 0) - (b.distance || 0));
  }, [geojson, userLocation, category]);

  const openInMaps = (address: string) => {
    const encodedAddress = encodeURIComponent(address);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nearest Donation Centres for "{donationName}"</DialogTitle>
          <DialogDescription>
            These centres accept <strong>{category}</strong> items and are closest to your location.
          </DialogDescription>
        </DialogHeader>

        {loading || locationLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">
              {locationLoading ? 'Getting your location...' : 'Loading donation centres...'}
            </p>
          </div>
        ) : locationError ? (
          <div className="text-center py-12">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium mb-2">Location access required</p>
            <p className="text-sm text-gray-500">
              Please enable location access to find nearby donation centres.
            </p>
          </div>
        ) : filteredCentres.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium mb-2">No matching centres found</p>
            <p className="text-sm text-gray-500">
              No donation centres found that accept {category} items.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCentres.slice(0, 5).map((centre, index) => (
              <div
                key={centre.properties.OBJECTID}
                className="border rounded-xl p-4 hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-blue-500 text-white">#{index + 1}</Badge>
                      {centre.distance && (
                        <div className="flex items-center gap-1 text-sm text-blue-600 font-semibold">
                          <Navigation className="h-3.5 w-3.5" />
                          {centre.distance.toFixed(1)} km away
                        </div>
                      )}
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{centre.properties.NAME}</h3>
                  </div>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-gray-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-gray-700">{centre.properties.FULLADDRESS}</p>
                      <p className="text-gray-500">Singapore {centre.properties.POSTCODE}</p>
                    </div>
                  </div>

                  <div className="text-sm">
                    <p className="font-medium text-gray-700 mb-1">Centre Type:</p>
                    <div className="flex flex-wrap gap-1">
                      {centre.properties.REUSETYPE.split(/[,/&]/).map((type, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {type.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="text-sm">
                    <p className="font-medium text-gray-700 mb-1">Accepts:</p>
                    <p className="text-gray-600 text-xs">{centre.properties.ACCEPTEDITEMS}</p>
                  </div>

                  {centre.properties.DESCRIPTION && (
                    <div className="text-sm">
                      <p className="text-gray-600 text-xs italic">{centre.properties.DESCRIPTION}</p>
                    </div>
                  )}
                </div>

                <Button
                  onClick={() => openInMaps(centre.properties.FULLADDRESS)}
                  size="sm"
                  className="w-full"
                  variant="outline"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open in Google Maps
                </Button>
              </div>
            ))}

            {filteredCentres.length > 5 && (
              <div className="text-center text-sm text-gray-500 py-2">
                +{filteredCentres.length - 5} more centres available. Visit the Donation Centres map for more.
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
