export interface PakistanGeography {
  [province: string]: {
    [division: string]: string[];
  };
}

export const pakistanGeography: PakistanGeography = {
  "Punjab": {
    "Bahawalpur Division": ["Bahawalpur", "Bahawalnagar", "Rahim Yar Khan"],
    "Dera Ghazi Khan Division": ["Dera Ghazi Khan", "Layyah", "Muzaffargarh", "Rajanpur", "Kot Addu", "Taunsa"],
    "Faisalabad Division": ["Faisalabad", "Chiniot", "Jhang", "Toba Tek Singh"],
    "Gujranwala Division": ["Gujranwala", "Hafizabad", "Narowal", "Sialkot", "Wazirabad"],
    "Gujarat Division": ["Gujarat", "Mandi Bahauddin", "Hafizabad"],
    "Lahore Division": ["Lahore", "Kasur", "Nankana Sahib", "Sheikhupura"],
    "Multan Division": ["Multan", "Khanewal", "Lodhran", "Vehari"],
    "Rawalpindi Division": ["Rawalpindi", "Attock", "Chakwal", "Jhelum", "Murree", "Talagang"],
    "Sahiwal Division": ["Sahiwal", "Okara", "Pakpattan"],
    "Sargodha Division": ["Sargodha", "Bhakkar", "Khushab", "Mianwali"]
  },
  "Khyber Pakhtunkhwa (KP)": {
    "Bannu Division": ["Bannu", "Lakki Marwat", "North Waziristan"],
    "Dera Ismail Khan Division": ["Dera Ismail Khan", "Tank", "South Waziristan"],
    "Hazara Division": ["Abbottabad", "Battagram", "Haripur", "Mansehra", "Kohistan", "Torghar"],
    "Kohat Division": ["Kohat", "Hangu", "Karak", "Kurram", "Orakzai"],
    "Malakand Division": ["Bajaur", "Buner", "Chitral", "Lower Dir", "Upper Dir", "Malakand", "Shangla", "Swat"],
    "Mardan Division": ["Mardan", "Swabi"],
    "Peshawar Division": ["Peshawar", "Charsadda", "Nowshera", "Khyber", "Mohmand"]
  },
  "Sindh": {
    "Hyderabad Division": ["Hyderabad", "Dadu", "Jamshoro", "Matiari", "Tando Allahyar", "Tando Muhammad Khan", "Badin", "Sujawal", "Thatta"],
    "Karachi Division": ["Karachi Central", "Karachi East", "Karachi South", "Karachi West", "Korangi", "Malir", "Keamari"],
    "Larkana Division": ["Larkana", "Jacobabad", "Kashmore", "Qambar Shahdadkot", "Shikarpur"],
    "Mirpur Khas Division": ["Mirpur Khas", "Tharparkar", "Umerkot"],
    "Shaheed Benazirabad Division": ["Shaheed Benazirabad", "Naushahro Feroze", "Sanghar"],
    "Sukkur Division": ["Sukkur", "Ghotki", "Khairpur"]
  },
  "Balochistan": {
    "Kalat Division": ["Kalat", "Awaran", "Khuzdar", "Mastung", "Surab", "Washuk"],
    "Makran Division": ["Gwadar", "Kech", "Panjgur"],
    "Nasirabad Division": ["Nasirabad", "Jaffarabad", "Jhal Magsi", "Kachhi", "Sohbatpur", "Usta Mohammad"],
    "Quetta Division": ["Quetta", "Chaman", "Killa Abdullah", "Pishin"],
    "Sibi Division": ["Sibi", "Dera Bugti", "Harnai", "Kohlu", "Ziarat"],
    "Zhob Division": ["Zhob", "Barkhan", "Killa Saifullah", "Loralai", "Musakhel", "Sherani", "Dukki"],
    "Rakhshan Division": ["Kharan", "Nushki", "Washuk", "Chagai"]
  },
  "Gilgit-Baltistan": {
    "Gilgit Division": ["Gilgit", "Ghizer", "Hunza", "Nagar", "Gupis-Yasin"],
    "Baltistan Division": ["Skardu", "Shigar", "Kharmang", "Ghanche", "Roundu"],
    "Diamer Division": ["Diamer", "Astore"]
  },
  "Azad Jammu & Kashmir (AJK)": {
    "Mirpur Division": ["Bhimber", "Kotli", "Mirpur"],
    "Muzaffarabad Division": ["Muzaffarabad", "Hattian Bala", "Neelum"],
    "Poonch Division": ["Bagh", "Haveli", "Poonch", "Sudhanoti"]
  },
  "Islamabad Capital Territory": {
    "Islamabad Division": ["Islamabad"]
  }
};
