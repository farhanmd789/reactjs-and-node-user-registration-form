const COUNTRIES_STATES = {
  India: [
    'Andhra Pradesh',
    'Bihar',
    'Delhi',
    'Gujarat',
    'Karnataka',
    'Kerala',
    'Maharashtra',
    'Punjab',
    'Rajasthan',
    'Tamil Nadu',
    'Telangana',
    'Uttar Pradesh',
    'West Bengal',
  ],
  'United States': [
    'California',
    'Florida',
    'Georgia',
    'Illinois',
    'Massachusetts',
    'New York',
    'North Carolina',
    'Ohio',
    'Pennsylvania',
    'Texas',
    'Washington',
  ],
  'United Kingdom': ['England', 'Northern Ireland', 'Scotland', 'Wales'],
  Canada: ['Alberta', 'British Columbia', 'Manitoba', 'Ontario', 'Quebec', 'Saskatchewan'],
  Australia: [
    'New South Wales',
    'Queensland',
    'South Australia',
    'Tasmania',
    'Victoria',
    'Western Australia',
  ],
  Germany: ['Baden-Württemberg', 'Bavaria', 'Berlin', 'Hamburg', 'Hesse', 'North Rhine-Westphalia'],
};

const GENDERS = ['Male', 'Female', 'Other'];

const HOBBIES = [
  'Reading',
  'Coding',
  'Sports',
  'Music',
  'Traveling',
  'Photography',
  'Gaming',
  'Cooking',
];

const USER_STATUSES = ['Active', 'Inactive'];

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const MAX_FILE_SIZE_MB = Number(process.env.MAX_FILE_SIZE_MB) || 2;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

module.exports = {
  COUNTRIES_STATES,
  GENDERS,
  HOBBIES,
  USER_STATUSES,
  ALLOWED_IMAGE_TYPES,
  MAX_FILE_SIZE_MB,
  MAX_FILE_SIZE_BYTES,
};
