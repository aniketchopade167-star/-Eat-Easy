export type IndiaState = {
  name: string;
  cities: string[];
};

export const INDIA_STATES: IndiaState[] = [
  {
    name: 'Maharashtra',
    cities: ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur', 'Kolhapur', 'Thane', 'Navi Mumbai', 'Amravati', 'Satara', 'Sangli', 'Jalgaon', 'Ahmednagar', 'Ratnagiri', 'Latur', 'Akola', 'Chandrapur', 'Parbhani', 'Osmanabad'],
  },
  {
    name: 'Delhi',
    cities: ['New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi', 'Central Delhi', 'Dwarka', 'Rohini', 'Pitampura', 'Saket', 'Lajpat Nagar', 'Connaught Place'],
  },
  {
    name: 'Karnataka',
    cities: ['Bengaluru', 'Mysuru', 'Hubballi', 'Mangaluru', 'Belagavi', 'Davanagere', 'Ballari', 'Vijayapura', 'Shivamogga', 'Tumakuru', 'Raichur', 'Bidar', 'Udupi', 'Kalaburagi'],
  },
  {
    name: 'Tamil Nadu',
    cities: ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Tiruppur', 'Erode', 'Vellore', 'Thoothukudi', 'Dindigul', 'Thanjavur', 'Ranipet', 'Sivakasi'],
  },
  {
    name: 'Telangana',
    cities: ['Hyderabad', 'Secunderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Nalgonda', 'Mahabubnagar', 'Ramagundam', 'Adilabad'],
  },
  {
    name: 'Gujarat',
    cities: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Junagadh', 'Gandhinagar', 'Anand', 'Navsari', 'Morbi', 'Mehsana', 'Bharuch', 'Surendranagar'],
  },
  {
    name: 'Rajasthan',
    cities: ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Ajmer', 'Udaipur', 'Bhilwara', 'Alwar', 'Bharatpur', 'Sikar', 'Pali', 'Sri Ganganagar', 'Chittorgarh', 'Pushkar'],
  },
  {
    name: 'Uttar Pradesh',
    cities: ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Meerut', 'Allahabad (Prayagraj)', 'Ghaziabad', 'Noida', 'Mathura', 'Bareilly', 'Aligarh', 'Moradabad', 'Firozabad', 'Jhansi', 'Gorakhpur', 'Ayodhya'],
  },
  {
    name: 'West Bengal',
    cities: ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Bardhaman', 'Malda', 'Baharampur', 'Darjeeling', 'Jalpaiguri', 'Kharagpur', 'Haldia'],
  },
  {
    name: 'Madhya Pradesh',
    cities: ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Rewa', 'Satna', 'Ratlam', 'Dewas', 'Chhindwara', 'Mandsaur', 'Vidisha'],
  },
  {
    name: 'Andhra Pradesh',
    cities: ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Kakinada', 'Tirupati', 'Rajahmundry', 'Kadapa', 'Vizianagaram', 'Eluru', 'Anantapur'],
  },
  {
    name: 'Punjab',
    cities: ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Pathankot', 'Hoshiarpur', 'Phagwara', 'Moga', 'Firozpur', 'Kapurthala'],
  },
  {
    name: 'Haryana',
    cities: ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Yamunanagar', 'Rohtak', 'Hisar', 'Karnal', 'Sonipat', 'Bhiwani', 'Kurukshetra', 'Panchkula'],
  },
  {
    name: 'Bihar',
    cities: ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Purnia', 'Darbhanga', 'Bihar Sharif', 'Arrah', 'Begusarai', 'Katihar', 'Munger', 'Hajipur'],
  },
  {
    name: 'Odisha',
    cities: ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Brahmapur', 'Sambalpur', 'Puri', 'Balasore', 'Baripada', 'Bhadrak', 'Koraput', 'Jeypore'],
  },
  {
    name: 'Kerala',
    cities: ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Kollam', 'Kannur', 'Thrissur', 'Palakkad', 'Alappuzha', 'Malappuram', 'Kottayam', 'Kasaragod', 'Munnar'],
  },
  {
    name: 'Jharkhand',
    cities: ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Deoghar', 'Phusro', 'Hazaribagh', 'Giridih', 'Ramgarh', 'Medininagar'],
  },
  {
    name: 'Uttarakhand',
    cities: ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rudrapur', 'Kashipur', 'Rishikesh', 'Nainital', 'Mussoorie', 'Almora'],
  },
  {
    name: 'Himachal Pradesh',
    cities: ['Shimla', 'Dharamshala', 'Solan', 'Mandi', 'Baddi', 'Palampur', 'Hamirpur', 'Nahan', 'Kullu', 'Manali'],
  },
  {
    name: 'Assam',
    cities: ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia', 'Tezpur', 'Bongaigaon', 'Dhubri', 'North Lakhimpur'],
  },
  {
    name: 'Chhattisgarh',
    cities: ['Raipur', 'Bhilai', 'Durg', 'Bilaspur', 'Korba', 'Raigarh', 'Jagdalpur', 'Rajnandgaon', 'Ambikapur'],
  },
  {
    name: 'Goa',
    cities: ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda', 'Calangute', 'Anjuna', 'Candolim'],
  },
  {
    name: 'Jammu & Kashmir',
    cities: ['Srinagar', 'Jammu', 'Anantnag', 'Sopore', 'Baramulla', 'Kathua', 'Udhampur', 'Gulmarg', 'Pahalgam'],
  },
  {
    name: 'Chandigarh',
    cities: ['Chandigarh', 'Sector 17', 'Sector 22', 'Sector 35', 'Industrial Area'],
  },
  {
    name: 'Puducherry',
    cities: ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'],
  },
  {
    name: 'Tripura',
    cities: ['Agartala', 'Dharmanagar', 'Udaipur', 'Kailasahar', 'Belonia'],
  },
  {
    name: 'Meghalaya',
    cities: ['Shillong', 'Tura', 'Jowai', 'Nongstoin'],
  },
  {
    name: 'Manipur',
    cities: ['Imphal', 'Thoubal', 'Bishnupur', 'Churachandpur'],
  },
  {
    name: 'Nagaland',
    cities: ['Kohima', 'Dimapur', 'Mokokchung', 'Wokha'],
  },
  {
    name: 'Arunachal Pradesh',
    cities: ['Itanagar', 'Naharlagun', 'Pasighat', 'Tawang', 'Bomdila'],
  },
  {
    name: 'Mizoram',
    cities: ['Aizawl', 'Lunglei', 'Champhai', 'Serchhip'],
  },
  {
    name: 'Sikkim',
    cities: ['Gangtok', 'Namchi', 'Gyalshing', 'Mangan'],
  },
  {
    name: 'Andaman & Nicobar Islands',
    cities: ['Port Blair', 'Havelock Island', 'Neil Island', 'Diglipur'],
  },
  {
    name: 'Dadra & Nagar Haveli',
    cities: ['Silvassa', 'Amli', 'Khanvel'],
  },
  {
    name: 'Daman & Diu',
    cities: ['Daman', 'Diu', 'Moti Daman'],
  },
  {
    name: 'Lakshadweep',
    cities: ['Kavaratti', 'Agatti', 'Minicoy', 'Amini'],
  },
  {
    name: 'Ladakh',
    cities: ['Leh', 'Kargil', 'Nubra Valley', 'Pangong'],
  },
];

// Flat list of all cities for fast search
export const ALL_CITIES: { city: string; state: string; display: string }[] = 
  INDIA_STATES.flatMap(s => s.cities.map(c => ({ city: c, state: s.name, display: `${c}, ${s.name}` })));
