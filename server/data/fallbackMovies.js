// Used only when the TMDB request fails (offline / rate-limited / revoked
// key) so the API always has something to return instead of erroring out.
// Same ids/titles as the frontend's own last-resort fallback
// (src/data/fallbackMovies.js) so a given movie id behaves the same
// whichever layer ends up serving it; posters are omitted here since the
// server has no bundler to inline image assets — the frontend already
// handles a missing poster gracefully.
export const FALLBACK_MOVIES = [
  { id: 101, title: 'Fighter', genres: ['Action', 'Drama'], rating: 7.8, duration: '2h 20m', poster: '/fallback-posters/M1.png', backdrop: '/fallback-posters/M1.png', overview: 'High-octane aerial action and a tale of duty and brotherhood set in the world of fighter pilots.', price: 220, cast: [
    { id: 9101, name: 'Arjun Malhotra', character: 'Sqn Ldr Vikram', photo: null },
    { id: 9102, name: 'Meher Kapadia', character: 'Wing Cdr Naina', photo: null },
    { id: 9103, name: 'Rohan Bhatt', character: 'Karan', photo: null },
    { id: 9104, name: 'Simran Oberai', character: 'Air Marshal Suri', photo: null },
  ] },
  { id: 102, title: 'Peddi', genres: ['Comedy', 'Family'], rating: 6.9, duration: '2h 5m', poster: '/fallback-posters/M2.png', backdrop: '/fallback-posters/M2.png', overview: 'A family drama with warm humor — traditions, rivalries and a big wedding plan that changes lives.', price: 190, cast: [
    { id: 9105, name: 'Suresh Nair', character: 'Peddi', photo: null },
    { id: 9106, name: 'Divya Menon', character: 'Anjali', photo: null },
    { id: 9107, name: 'Gopal Iyer', character: 'Uncle Ravi', photo: null },
    { id: 9108, name: 'Kavya Pillai', character: 'Meena', photo: null },
  ] },
  { id: 103, title: 'Kalki 3242', genres: ['Sci-Fi', 'Action'], rating: 8.1, duration: '2h 41m', poster: '/fallback-posters/M3.png', backdrop: '/fallback-posters/M3.png', overview: 'A mythic future collides with an ancient prophecy in this genre-bending epic.', price: 260, cast: [
    { id: 9109, name: 'Aditya Rao', character: 'Kalki', photo: null },
    { id: 9110, name: 'Meera Kapoor', character: 'Devika', photo: null },
    { id: 9111, name: 'Farhan Sheikh', character: 'Commander Vyas', photo: null },
    { id: 9112, name: 'Priya Dutta', character: 'Oracle Nila', photo: null },
  ] },
  { id: 104, title: 'Shadow Line', genres: ['Thriller'], rating: 7.2, duration: '2h 2m', poster: '/fallback-posters/M4.png', backdrop: '/fallback-posters/M4.png', overview: 'A detective unravels a conspiracy that reaches the top of the city.', price: 210, cast: [
    { id: 9113, name: 'Imran Qureshi', character: 'Inspector Dev', photo: null },
    { id: 9114, name: 'Ritu Malhotra', character: 'Anya', photo: null },
    { id: 9115, name: 'Sameer Kulkarni', character: 'Mr. Rathi', photo: null },
    { id: 9116, name: 'Neha Verma', character: 'Reporter Suman', photo: null },
  ] },
  { id: 105, title: 'Monsoon Diaries', genres: ['Romance', 'Drama'], rating: 7.5, duration: '2h 12m', poster: '/fallback-posters/M5.png', backdrop: '/fallback-posters/M5.png', overview: 'Two strangers, one rainy season, and a love story told in letters.', price: 200, cast: [
    { id: 9117, name: 'Kabir Anand', character: 'Aman', photo: null },
    { id: 9118, name: 'Ishita Sen', character: 'Meher', photo: null },
    { id: 9119, name: 'Ananya Ghosh', character: 'Rina', photo: null },
    { id: 9120, name: 'Dev Khanna', character: 'Postmaster Joshi', photo: null },
  ] },
  { id: 106, title: 'Iron Circuit', genres: ['Action', 'Sci-Fi'], rating: 7.0, duration: '2h 8m', poster: '/fallback-posters/M6.png', backdrop: '/fallback-posters/M6.png', overview: 'A rogue engineer builds an exosuit to take down a corrupt megacorp.', price: 230, cast: [
    { id: 9121, name: 'Rakesh Bhalla', character: 'Nikhil', photo: null },
    { id: 9122, name: 'Tara Sen', character: 'Dr. Ayesha', photo: null },
    { id: 9123, name: 'Nikhil Chandra', character: 'CEO Malik', photo: null },
    { id: 9124, name: 'Priyanka Desai', character: 'Ops Lead Rhea', photo: null },
  ] },
  { id: 107, title: 'The Last Laugh', genres: ['Comedy'], rating: 6.6, duration: '1h 58m', poster: '/fallback-posters/M7.png', backdrop: '/fallback-posters/M7.png', overview: "A washed-up comedian gets one final shot at the big stage.", price: 180, cast: [
    { id: 9125, name: 'Wasim Farooqi', character: 'Bobby', photo: null },
    { id: 9126, name: 'Leela Krishnan', character: 'Manager Pinky', photo: null },
    { id: 9127, name: 'Aisha Contractor', character: 'Club Owner Meher', photo: null },
    { id: 9128, name: 'Rudra Thakur', character: 'Rival Comic Sunny', photo: null },
  ] },
  { id: 108, title: 'Crimson Tide House', genres: ['Horror', 'Thriller'], rating: 7.3, duration: '1h 50m', poster: '/fallback-posters/M8.png', backdrop: '/fallback-posters/M8.png', overview: 'A family inherits a house with a history that refuses to stay buried.', price: 210, cast: [
    { id: 9129, name: 'Aryan Kohli', character: 'Nihal', photo: null },
    { id: 9130, name: 'Sana Reddy', character: 'Priya', photo: null },
    { id: 9131, name: 'Vikrant Sarin', character: 'Caretaker Bhola', photo: null },
    { id: 9132, name: 'Fiza Ahmed', character: 'Aunt Kamala', photo: null },
  ] },
]
