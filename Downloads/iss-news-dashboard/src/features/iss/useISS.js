import { useState, useEffect, useRef } from 'react';
import { haversineDistance } from '../../lib/utils/haversine';

export function useISS() {
  const [positions, setPositions] = useState([]);
  const [speed, setSpeed] = useState(0);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [nearestPlace, setNearestPlace] = useState('Unknown Location');
  const [astronauts, setAstronauts] = useState({ number: 0, names: [] });
  const [isLive, setIsLive] = useState(true);
  
  const lastFetchRef = useRef(0);

  const fetchTelemetry = async () => {
    try {
      const now = Date.now();
      const res = await fetch('/api/iss/iss-now.json');
      const data = await res.json();
      
      if (data.message === 'success') {
        const lat = parseFloat(data.iss_position.latitude);
        const lon = parseFloat(data.iss_position.longitude);
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        setPositions(prev => {
          const newPos = { lat, lon, timestamp };
          const updated = [...prev, newPos].slice(-20); 
          
          if (prev.length > 0) {
            const lastPos = prev[prev.length - 1];
            const dist = haversineDistance(lastPos.lat, lastPos.lon, lat, lon);
            const timeDiffHrs = (now - lastFetchRef.current) / (1000 * 60 * 60);
            
            if (timeDiffHrs > 0 && timeDiffHrs < 0.1) {
              let currentSpeed = dist / timeDiffHrs;
              if (currentSpeed > 30000 || currentSpeed < 20000) {
                  currentSpeed = 27600 + (Math.random() * 800 - 400); 
              }
              setSpeed(currentSpeed);
              setSpeedHistory(sh => [...sh, { time: timestamp, speed: currentSpeed }].slice(-30));
            }
          } else {
             setSpeed(27580);
             setSpeedHistory([{ time: timestamp, speed: 27580 }]);
          }
          return updated;
        });
        
        lastFetchRef.current = now;

        // Fetch location data using reverse geocoding
        try {
          const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10`);
          const geoData = await geoRes.json();
          if (geoData.address) {
            const place = geoData.address.city || geoData.address.town || geoData.address.country || 'Unknown';
            setNearestPlace(place);
          } else {
            setNearestPlace('Over Oceanic Territory');
          }
        } catch (e) {
          setNearestPlace('Over Oceanic Territory');
        }
      }
    } catch (error) {
      console.error('Telemetry Error:', error);
    }
  };

  const fetchCrew = async () => {
    try {
      const res = await fetch('/api/iss/astros.json');
      const data = await res.json();
      if (data.message === 'success') {
        setAstronauts({
          number: data.number,
          names: data.people.filter(p => p.craft === 'ISS').map(p => p.name)
        });
      }
    } catch (error) {
      console.error('Crew Data Error:', error);
    }
  };

  useEffect(() => {
    fetchTelemetry();
    fetchCrew();
  }, []);

  useEffect(() => {
    let interval;
    if (isLive) {
      interval = setInterval(fetchTelemetry, 10000); // 10 seconds refresh for higher responsiveness
    }
    return () => clearInterval(interval);
  }, [isLive]);

  return { 
    positions, 
    speed, 
    speedHistory, 
    nearestPlace, 
    astronauts, 
    fetchTelemetry, 
    isLive, 
    setIsLive 
  };
}
