package database

import (
	"log"

	"gorm.io/gorm"

	"github.com/bandbaja/backend/internal/models"
)

var seedHalls = []models.MarriageHall{
	{Name: "The Four Seasons", Place: "Kareli, Noorullah Road", City: "Prayagraj", Rating: float64Pointer(4.3), ReviewCount: intPointer(1693), Capacity: intPointer(800), StartingPrice: intPointer(1000000)},
	{Name: "Grand Garden", Place: "Karelabagh, Kareli", City: "Prayagraj", Rating: float64Pointer(4.3), ReviewCount: intPointer(661), Capacity: intPointer(600), StartingPrice: intPointer(1000000)},
	{Name: "H.S. Garden", Place: "Ghaus Nagar, Kareli", City: "Prayagraj", Rating: float64Pointer(3.9), ReviewCount: intPointer(1108), Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "Mustafa Garden", Place: "Azad Nagar, Kareli", City: "Prayagraj", Rating: float64Pointer(4.2), ReviewCount: intPointer(342), Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "Bhagwati Garden", Place: "Nyaya Marg, Civil Lines", City: "Prayagraj", Rating: float64Pointer(4.3), ReviewCount: intPointer(377), Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "Hotel Harsh Ananda", Place: "Mahatma Gandhi Marg, Civil Lines", City: "Prayagraj", Rating: float64Pointer(3.8), ReviewCount: intPointer(1659), Capacity: intPointer(1200), StartingPrice: intPointer(1000000)},
	{Name: "Gangotri Garden", Place: "Lal Bahadur Shastri Marg, Civil Lines", City: "Prayagraj", Rating: float64Pointer(4.0), ReviewCount: intPointer(480), Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "Hotel Yugantar and Banquets", Place: "Tej Bahadur Sapru Road, Civil Lines", City: "Prayagraj", Rating: float64Pointer(4.6), ReviewCount: intPointer(8), Capacity: intPointer(300), StartingPrice: intPointer(1000000)},
	{Name: "Banshi Bhawan", Place: "Tagore Town, George Town", City: "Prayagraj", Rating: float64Pointer(4.0), ReviewCount: intPointer(1507), Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "Shiv Vatika Marriage Hall", Place: "Panna Lal Road, George Town", City: "Prayagraj", Capacity: intPointer(600), StartingPrice: intPointer(1000000)},
	{Name: "K.P. Mini Community Centre", Place: "Mahatma Gandhi Marg, George Town", City: "Prayagraj", Capacity: intPointer(1500), StartingPrice: intPointer(1000000)},
	{Name: "Pankhuri Garden", Place: "Mahatma Gandhi Marg, George Town", City: "Prayagraj", Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "Boat Club Guest House", Place: "Yamuna Bank Road, Kydganj", City: "Prayagraj", Capacity: intPointer(3000), StartingPrice: intPointer(1000000)},
	{Name: "Hotel Triveni Darshan", Place: "Yamuna Bank Road, Kydganj", City: "Prayagraj", Capacity: intPointer(150), StartingPrice: intPointer(1000000)},
	{Name: "Rajwada Palace", Place: "Mawaiya Road, Naini", City: "Prayagraj", Capacity: intPointer(1050), StartingPrice: intPointer(1000000)},
	{Name: "Vrindavan Garden", Place: "Near Shemford School, Naini", City: "Prayagraj", Rating: float64Pointer(4.2), ReviewCount: intPointer(574), Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "Crown Garden", Place: "Madauka Road, Naini", City: "Prayagraj", Rating: float64Pointer(4.5), ReviewCount: intPointer(113), Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "ERA Marriage Garden", Place: "Dandi Rewa Road, Mahewa", City: "Prayagraj", Rating: float64Pointer(4.3), ReviewCount: intPointer(349), Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "Heritage Resort", Place: "GT Road, Andawa Chauraha, Jhusi", City: "Prayagraj", Capacity: intPointer(300), StartingPrice: intPointer(1000000)},
	{Name: "Sudha Vatika", Place: "Near Dhoomanganj Police Station", City: "Prayagraj", Rating: float64Pointer(4.0), ReviewCount: intPointer(743), Capacity: intPointer(1200), StartingPrice: intPointer(1000000)},
	{Name: "DownTown Banquet And Lawns", Place: "Kotwa Road, Jhalwa", City: "Prayagraj", Rating: float64Pointer(4.9), ReviewCount: intPointer(74), Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "Hotel Kanha Shyam", Place: "Civil Lines", City: "Prayagraj", Capacity: intPointer(300), StartingPrice: intPointer(1000000)},
	{Name: "Heera Vatika", Place: "Civil Road, Civil Lines", City: "Prayagraj", Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "Prayag Holidays", Place: "Near Sports Club, Lukarganj", City: "Prayagraj", Capacity: intPointer(1500), StartingPrice: intPointer(1000000)},
	{Name: "Janak Bhawan", Place: "Tula Ram Bagh, Shobhatiyabagh", City: "Prayagraj", Capacity: intPointer(600), StartingPrice: intPointer(1000000)},
	{Name: "Tulshi Garden", Place: "Tula Ram Bagh", City: "Prayagraj", Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "CPS Castle Club", Place: "Nawab Yusuf Road, Civil Lines", City: "Prayagraj", Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
	{Name: "SH&B Hotel Millennium Inn & Banquet", Place: "Nyay Marg, Hastings Road", City: "Prayagraj", Rating: float64Pointer(3.6), ReviewCount: intPointer(35), Capacity: intPointer(1000), StartingPrice: intPointer(1000000)},
}

func float64Pointer(value float64) *float64 { return &value }
func intPointer(value int) *int             { return &value }

func Seed(db *gorm.DB) {
	var count int64
	if err := db.Model(&models.MarriageHall{}).Count(&count).Error; err != nil {
		log.Printf("seed count failed: %v", err)
		return
	}
	if count == 0 {
		if err := db.Create(&seedHalls).Error; err != nil {
			log.Printf("seed failed: %v", err)
			return
		}
		log.Printf("seeded %d marriage halls", len(seedHalls))
	}

	var ownerCount int64
	if err := db.Model(&models.Owner{}).Count(&ownerCount).Error; err != nil {
		log.Printf("owner seed count failed: %v", err)
		return
	}
	if ownerCount == 0 {
		owners := []models.Owner{
			{Name: "Aarav Mehta", Phone: "9876543210", HallID: 1},
			{Name: "Diya Kapoor", Phone: "9876501234", HallID: 2},
		}
		if err := db.Create(&owners).Error; err != nil {
			log.Printf("owner seed failed: %v", err)
		}
	}
}
