/**
 * Comprehensive India-Wide Stations and Cities Registry
 * Covering Major States & Union Territories of India
 */

export const INDIA_STATES = [
  'All India',
  'Delhi',
  'Maharashtra',
  'Karnataka',
  'Tamil Nadu',
  'Telangana',
  'West Bengal',
  'Uttar Pradesh',
  'Gujarat',
  'Rajasthan',
  'Punjab & Haryana',
  'Madhya Pradesh',
  'Bihar',
  'Kerala',
  'Odisha',
  'Assam',
  'Uttarakhand',
  'Jammu & Kashmir',
  'Goa',
];

export const INDIA_MONITORING_STATIONS = [
  // --- National Capital Region (Delhi) ---
  { id: 'del-central', name: 'Connaught Place / Central', city: 'New Delhi', state: 'Delhi', lat: 28.6315, lon: 77.2167 },
  { id: 'del-anand-vihar', name: 'Anand Vihar CPCB', city: 'Delhi', state: 'Delhi', lat: 28.6469, lon: 77.3160 },
  { id: 'del-ito', name: 'ITO Intersection', city: 'Delhi', state: 'Delhi', lat: 28.6289, lon: 77.2407 },
  { id: 'del-punjabi-bagh', name: 'Punjabi Bagh', city: 'Delhi', state: 'Delhi', lat: 28.6725, lon: 77.1264 },
  { id: 'del-rk-puram', name: 'R.K. Puram', city: 'Delhi', state: 'Delhi', lat: 28.5660, lon: 77.1767 },
  { id: 'del-jln', name: 'Jawaharlal Nehru Stadium', city: 'Delhi', state: 'Delhi', lat: 28.5833, lon: 77.2344 },
  { id: 'del-igi', name: 'IGI Airport T3', city: 'Delhi', state: 'Delhi', lat: 28.5562, lon: 77.0999 },
  { id: 'del-lodhi', name: 'Lodhi Road IMD', city: 'Delhi', state: 'Delhi', lat: 28.5910, lon: 77.2270 },
  { id: 'del-dwarka', name: 'Dwarka Sector 8', city: 'Delhi', state: 'Delhi', lat: 28.5710, lon: 77.0710 },
  { id: 'del-rohini', name: 'Rohini Sector 16', city: 'Delhi', state: 'Delhi', lat: 28.7325, lon: 77.1190 },
  { id: 'del-noida', name: 'Sector 62', city: 'Noida', state: 'Uttar Pradesh', lat: 28.6271, lon: 77.3653 },
  { id: 'del-gurugram', name: 'Vikas Sadan / Cyber Hub', city: 'Gurugram', state: 'Punjab & Haryana', lat: 28.4595, lon: 77.0266 },

  // --- Maharashtra ---
  { id: 'bom-colaba', name: 'Colaba / South Mumbai', city: 'Mumbai', state: 'Maharashtra', lat: 18.9067, lon: 72.8147 },
  { id: 'bom-bkc', name: 'Bandra Kurla Complex (BKC)', city: 'Mumbai', state: 'Maharashtra', lat: 19.0657, lon: 72.8687 },
  { id: 'bom-kurla', name: 'Kurla West', city: 'Mumbai', state: 'Maharashtra', lat: 19.0726, lon: 72.8845 },
  { id: 'bom-borivali', name: 'Borivali East', city: 'Mumbai', state: 'Maharashtra', lat: 19.2288, lon: 72.8541 },
  { id: 'pun-shivaji', name: 'Shivajinagar', city: 'Pune', state: 'Maharashtra', lat: 18.5314, lon: 73.8446 },
  { id: 'pun-hadapsar', name: 'Hadapsar', city: 'Pune', state: 'Maharashtra', lat: 18.5089, lon: 73.9260 },
  { id: 'nag-civil', name: 'Civil Lines', city: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lon: 79.0882 },

  // --- Karnataka ---
  { id: 'blr-bapuji', name: 'BTM Layout', city: 'Bengaluru', state: 'Karnataka', lat: 12.9166, lon: 77.6101 },
  { id: 'blr-city', name: 'City Railway Station / Majestic', city: 'Bengaluru', state: 'Karnataka', lat: 12.9784, lon: 77.5694 },
  { id: 'blr-whitefield', name: 'Whitefield IT Export Zone', city: 'Bengaluru', state: 'Karnataka', lat: 12.9698, lon: 77.7500 },
  { id: 'blr-peenya', name: 'Peenya Industrial Area', city: 'Bengaluru', state: 'Karnataka', lat: 13.0285, lon: 77.5197 },
  { id: 'mys-hebbal', name: 'Hebbal 1st Stage', city: 'Mysuru', state: 'Karnataka', lat: 12.3556, lon: 76.6025 },

  // --- Tamil Nadu ---
  { id: 'che-alandur', name: 'Alandur Bus Depot', city: 'Chennai', state: 'Tamil Nadu', lat: 13.0034, lon: 80.2016 },
  { id: 'che-manali', name: 'Manali Industrial Area', city: 'Chennai', state: 'Tamil Nadu', lat: 13.1667, lon: 80.2667 },
  { id: 'che-velachery', name: 'Velachery', city: 'Chennai', state: 'Tamil Nadu', lat: 12.9759, lon: 80.2212 },
  { id: 'cbe-sidco', name: 'SIDCO Kurichi', city: 'Coimbatore', state: 'Tamil Nadu', lat: 10.9575, lon: 76.9686 },

  // --- Telangana ---
  { id: 'hyd-sanath', name: 'Sanathnagar', city: 'Hyderabad', state: 'Telangana', lat: 17.4563, lon: 78.4439 },
  { id: 'hyd-hitec', name: 'HITEC City', city: 'Hyderabad', state: 'Telangana', lat: 17.4474, lon: 78.3762 },
  { id: 'hyd-charminar', name: 'Charminar Heritage Zone', city: 'Hyderabad', state: 'Telangana', lat: 17.3616, lon: 78.4747 },

  // --- West Bengal ---
  { id: 'ccu-victoria', name: 'Victoria Memorial', city: 'Kolkata', state: 'West Bengal', lat: 22.5448, lon: 88.3426 },
  { id: 'ccu-jadavpur', name: 'Jadavpur University', city: 'Kolkata', state: 'West Bengal', lat: 22.4989, lon: 88.3718 },
  { id: 'ccu-rabindra', name: 'Rabindra Bharati / Sinthee', city: 'Kolkata', state: 'West Bengal', lat: 22.6226, lon: 88.3804 },
  { id: 'ccu-howrah', name: 'Ghusuri / Howrah', city: 'Howrah', state: 'West Bengal', lat: 22.6083, lon: 88.3512 },

  // --- Uttar Pradesh ---
  { id: 'lko-lalbagh', name: 'Lalbagh', city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lon: 80.9462 },
  { id: 'lko-talkatora', name: 'Talkatora District', city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8333, lon: 80.8917 },
  { id: 'kan-nehru', name: 'Nehru Nagar', city: 'Kanpur', state: 'Uttar Pradesh', lat: 26.4716, lon: 80.3340 },
  { id: 'var-bhu', name: 'BHU Campus', city: 'Varanasi', state: 'Uttar Pradesh', lat: 25.2677, lon: 82.9913 },
  { id: 'agr-sanjay', name: 'Sanjay Palace / Taj Zone', city: 'Agra', state: 'Uttar Pradesh', lat: 27.2000, lon: 78.0167 },

  // --- Gujarat ---
  { id: 'amd-maninagar', name: 'Maninagar', city: 'Ahmedabad', state: 'Gujarat', lat: 22.9984, lon: 72.6033 },
  { id: 'amd-navrangpura', name: 'Navrangpura', city: 'Ahmedabad', state: 'Gujarat', lat: 23.0374, lon: 72.5562 },
  { id: 'srt-limbayat', name: 'Limbayat', city: 'Surat', state: 'Gujarat', lat: 21.1833, lon: 72.8667 },

  // --- Rajasthan ---
  { id: 'jai-adars', name: 'Adarsh Nagar', city: 'Jaipur', state: 'Rajasthan', lat: 26.9038, lon: 75.8364 },
  { id: 'jai-shastri', name: 'Shastri Nagar', city: 'Jaipur', state: 'Rajasthan', lat: 26.9366, lon: 75.7955 },
  { id: 'jod-soor', name: 'Soorsagar', city: 'Jodhpur', state: 'Rajasthan', lat: 26.3117, lon: 73.0033 },

  // --- Punjab & Haryana ---
  { id: 'chd-sector22', name: 'Sector 22', city: 'Chandigarh', state: 'Punjab & Haryana', lat: 30.7333, lon: 76.7794 },
  { id: 'amr-golden', name: 'Golden Temple Area', city: 'Amritsar', state: 'Punjab & Haryana', lat: 31.6200, lon: 74.8765 },
  { id: 'lud-civil', name: 'Civil Lines', city: 'Ludhiana', state: 'Punjab & Haryana', lat: 30.9010, lon: 75.8573 },

  // --- Madhya Pradesh ---
  { id: 'bho-ttnagar', name: 'T.T. Nagar', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2333, lon: 77.4000 },
  { id: 'ind-chhoti', name: 'Chhoti Gwaltoli', city: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lon: 75.8577 },

  // --- Bihar ---
  { id: 'pat-muradpur', name: 'Muradpur', city: 'Patna', state: 'Bihar', lat: 25.6186, lon: 85.1706 },
  { id: 'pat-samastipur', name: 'DRM Office', city: 'Patna', state: 'Bihar', lat: 25.6022, lon: 85.1200 },

  // --- Kerala ---
  { id: 'koc-vytilla', name: 'Vyttila Mobility Hub', city: 'Kochi', state: 'Kerala', lat: 9.9676, lon: 76.3197 },
  { id: 'tvm-palayam', name: 'Palayam', city: 'Thiruvananthapuram', state: 'Kerala', lat: 8.5034, lon: 76.9535 },

  // --- Odisha ---
  { id: 'bbi-patia', name: 'Patia IT Corridor', city: 'Bhubaneswar', state: 'Odisha', lat: 20.3588, lon: 85.8164 },

  // --- Assam & North-East ---
  { id: 'gau-panbazar', name: 'Panbazar', city: 'Guwahati', state: 'Assam', lat: 26.1862, lon: 91.7454 },

  // --- Uttarakhand ---
  { id: 'ded-clock', name: 'Clock Tower / Rajpur Road', city: 'Dehradun', state: 'Uttarakhand', lat: 30.3256, lon: 78.0436 },

  // --- Jammu & Kashmir ---
  { id: 'sri-lalchowk', name: 'Lal Chowk', city: 'Srinagar', state: 'Jammu & Kashmir', lat: 34.0725, lon: 74.8089 },

  // --- Goa ---
  { id: 'goa-panaji', name: 'Patto Plaza', city: 'Panaji', state: 'Goa', lat: 15.4909, lon: 73.8278 },
];

/**
 * Unique list of Indian cities with primary coordinates
 */
export const INDIA_CITIES = Array.from(
  new Map(
    INDIA_MONITORING_STATIONS.map((st) => [
      `${st.city}, ${st.state}`,
      {
        name: `${st.city}, ${st.state}`,
        city: st.city,
        state: st.state,
        lat: st.lat,
        lon: st.lon,
      },
    ])
  ).values()
);

export const DEFAULT_NATIONAL_LOCATION = {
  name: 'New Delhi, Delhi',
  city: 'New Delhi',
  state: 'Delhi',
  lat: 28.6315,
  lon: 77.2167,
};
