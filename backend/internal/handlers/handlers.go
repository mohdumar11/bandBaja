package handlers

import (
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"github.com/bandbaja/backend/internal/models"
)

type Handler struct {
	DB *gorm.DB
}

type AvailabilityUpdateRequest struct {
	Date   string `json:"date" binding:"required"`
	Status string `json:"status" binding:"required,oneof=available booked"`
}

type EnquiryRequest struct {
	HallID uint   `json:"hallId" binding:"required"`
	Name   string `json:"name" binding:"required,min=2,max=200"`
	Email  string `json:"email" binding:"required,email,max=320"`
	Mobile string `json:"mobile" binding:"required,len=10"`
	Date   string `json:"date" binding:"required"`
}

type OwnerLoginRequest struct {
	Phone string `json:"phone" binding:"required,len=10"`
}

type OwnerEntryRequest struct {
	Name          string `json:"name" binding:"required,min=2,max=200"`
	Email         string `json:"email" binding:"omitempty,email,max=320"`
	Mobile        string `json:"mobile" binding:"required,len=10"`
	EventDate     string `json:"eventDate" binding:"required"`
	EventType     string `json:"eventType" binding:"max=100"`
	GuestCount    int    `json:"guestCount" binding:"gte=0"`
	Status        string `json:"status" binding:"required,oneof=enquiry prebooked confirmed cancelled"`
	TotalAmount   int64  `json:"totalAmount" binding:"gte=0"`
	AdvanceAmount int64  `json:"advanceAmount" binding:"gte=0"`
	Notes         string `json:"notes" binding:"max=5000"`
	FollowUpDate  string `json:"followUpDate"`
}

func parseOptionalDate(value string) (*time.Time, error) {
	if strings.TrimSpace(value) == "" {
		return nil, nil
	}
	parsed, err := time.Parse("2006-01-02", value)
	if err != nil {
		return nil, err
	}
	return &parsed, nil
}

func (h *Handler) ListHalls(c *gin.Context) {
	var halls []models.MarriageHall
	query := h.DB.Model(&models.MarriageHall{})

	if name := strings.TrimSpace(c.Query("query")); name != "" {
		query = query.Where("LOWER(name) LIKE ?", "%"+strings.ToLower(name)+"%")
	}
	if place := strings.TrimSpace(c.Query("place")); place != "" {
		search := "%" + strings.ToLower(place) + "%"
		query = query.Where("LOWER(place) LIKE ? OR LOWER(city) LIKE ?", search, search)
	}

	if err := query.Find(&halls).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to load halls"})
		return
	}
	c.JSON(http.StatusOK, halls)
}

func (h *Handler) GetHall(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid hall id"})
		return
	}

	var hall models.MarriageHall
	if err := h.DB.First(&hall, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Hall not found"})
		return
	}
	c.JSON(http.StatusOK, hall)
}

func (h *Handler) GetAvailability(c *gin.Context) {
	hallID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid hall id"})
		return
	}

	year, err := strconv.Atoi(c.Query("year"))
	if err != nil {
		year = time.Now().Year()
	}
	month, err := strconv.Atoi(c.Query("month"))
	if err != nil {
		month = int(time.Now().Month()) - 1
	}
	if month < 0 || month > 11 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Month must be between 0 and 11"})
		return
	}

	start := time.Date(year, time.Month(month+1), 1, 0, 0, 0, 0, time.UTC)
	end := start.AddDate(0, 1, 0)

	var rows []models.HallAvailability
	if err := h.DB.Where("hall_id = ? AND date >= ? AND date < ?", hallID, start, end).Find(&rows).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to load availability"})
		return
	}

	dates := make(map[string]string)
	for day := start; day.Before(end); day = day.AddDate(0, 0, 1) {
		key := day.Format("2006-01-02")
		dates[key] = "available"
	}
	for _, row := range rows {
		dates[row.Date.Format("2006-01-02")] = row.Status
	}

	c.JSON(http.StatusOK, gin.H{"hallId": hallID, "year": year, "month": month, "dates": dates})
}

func (h *Handler) UpdateAvailability(c *gin.Context) {
	hallID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid hall id"})
		return
	}

	var req AvailabilityUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Date must use YYYY-MM-DD"})
		return
	}

	var row models.HallAvailability
	result := h.DB.Where("hall_id = ? AND date = ?", hallID, date).First(&row)
	if result.Error == nil {
		row.Status = req.Status
		if err := h.DB.Save(&row).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to update availability"})
			return
		}
	} else if result.Error == gorm.ErrRecordNotFound {
		row = models.HallAvailability{HallID: uint(hallID), Date: date, Status: req.Status}
		if err := h.DB.Create(&row).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to update availability"})
			return
		}
	} else {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to update availability"})
		return
	}

	c.Status(http.StatusNoContent)
}

func (h *Handler) CreateEnquiry(c *gin.Context) {
	var req EnquiryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Date must use YYYY-MM-DD"})
		return
	}

	var booked models.HallAvailability
	err = h.DB.Where("hall_id = ? AND date = ? AND status = ?", req.HallID, date, "booked").First(&booked).Error
	if err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "This date is already booked"})
		return
	}

	var duplicate models.HallEnquiry
	err = h.DB.Where("hall_id = ? AND date = ? AND mobile = ?", req.HallID, date, req.Mobile).First(&duplicate).Error
	if err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "An enquiry already exists for this date"})
		return
	}

	enquiry := models.HallEnquiry{
		HallID: req.HallID,
		Name:   strings.TrimSpace(req.Name),
		Email:  strings.TrimSpace(req.Email),
		Mobile: strings.TrimSpace(req.Mobile),
		Date:   date,
		Status: "pending",
	}

	if err := h.DB.Create(&enquiry).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to create enquiry"})
		return
	}

	c.JSON(http.StatusCreated, enquiry)
}

func (h *Handler) OwnerEnquiries(c *gin.Context) {
	hallID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid hall id"})
		return
	}

	var enquiries []models.HallEnquiry
	if err := h.DB.Where("hall_id = ?", hallID).Order("created_at DESC").Find(&enquiries).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to load enquiries"})
		return
	}
	c.JSON(http.StatusOK, enquiries)
}

func (h *Handler) LoginOwner(c *gin.Context) {
	var req OwnerLoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	var owner models.Owner
	if err := h.DB.Where("phone = ?", req.Phone).First(&owner).Error; err == nil {
		c.JSON(http.StatusOK, gin.H{
			"id":      fmt.Sprintf("owner-%d", owner.ID),
			"name":    owner.Name,
			"phone":   owner.Phone,
			"role":    "owner",
			"ownerId": owner.HallID,
		})
		return
	}

	c.JSON(http.StatusUnauthorized, gin.H{"error": "Phone number is not registered as a hall owner"})
}

func (h *Handler) ListOwnerEntries(c *gin.Context) {
	hallID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid hall id"})
		return
	}

	var entries []models.HallOwnerEntry
	query := h.DB.Where("hall_id = ?", hallID).Order("event_date ASC, created_at DESC")
	if status := strings.TrimSpace(c.Query("status")); status != "" {
		query = query.Where("status = ?", status)
	}
	if err := query.Find(&entries).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to load owner entries"})
		return
	}
	c.JSON(http.StatusOK, entries)
}

func (h *Handler) CreateOwnerEntry(c *gin.Context) {
	hallID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid hall id"})
		return
	}

	var req OwnerEntryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	eventDate, err := time.Parse("2006-01-02", req.EventDate)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Event date must use YYYY-MM-DD"})
		return
	}
	followUpDate, err := parseOptionalDate(req.FollowUpDate)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Follow-up date must use YYYY-MM-DD"})
		return
	}
	if req.AdvanceAmount > req.TotalAmount {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Advance amount cannot exceed total amount"})
		return
	}

	var availability models.HallAvailability
	result := h.DB.Where("hall_id = ? AND date = ? AND status = ?", hallID, eventDate, "booked").First(&availability)
	if result.Error == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "This date is already booked"})
		return
	}
	if result.Error != gorm.ErrRecordNotFound {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to check date availability"})
		return
	}

	entry := models.HallOwnerEntry{
		HallID: uint(hallID), Name: strings.TrimSpace(req.Name), Email: strings.TrimSpace(req.Email),
		Mobile: strings.TrimSpace(req.Mobile), EventDate: eventDate, EventType: strings.TrimSpace(req.EventType),
		GuestCount: req.GuestCount, Status: req.Status, TotalAmount: req.TotalAmount,
		AdvanceAmount: req.AdvanceAmount, RemainingAmount: req.TotalAmount - req.AdvanceAmount,
		Notes: strings.TrimSpace(req.Notes), FollowUpDate: followUpDate,
	}

	if err := h.DB.Create(&entry).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to create owner entry"})
		return
	}

	if entry.Status == "confirmed" {
		if err := h.DB.Where("hall_id = ? AND date = ?", entry.HallID, entry.EventDate).First(&models.HallAvailability{}).Error; err != nil {
			if err == gorm.ErrRecordNotFound {
				h.DB.Create(&models.HallAvailability{HallID: entry.HallID, Date: entry.EventDate, Status: "booked"})
			}
		}
	}

	c.JSON(http.StatusCreated, entry)
}

func (h *Handler) UpdateOwnerEntry(c *gin.Context) {
	hallID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid hall id"})
		return
	}
	entryID, err := strconv.Atoi(c.Param("entryId"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid entry id"})
		return
	}

	var entry models.HallOwnerEntry
	if err := h.DB.Where("id = ? AND hall_id = ?", entryID, hallID).First(&entry).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Entry not found"})
		return
	}

	var req OwnerEntryRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	eventDate, err := time.Parse("2006-01-02", req.EventDate)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Event date must use YYYY-MM-DD"})
		return
	}
	followUpDate, err := parseOptionalDate(req.FollowUpDate)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Follow-up date must use YYYY-MM-DD"})
		return
	}
	if req.AdvanceAmount > req.TotalAmount {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Advance amount cannot exceed total amount"})
		return
	}

	if !eventDate.Equal(entry.EventDate) {
		var availability models.HallAvailability
		result := h.DB.Where("hall_id = ? AND date = ? AND status = ?", hallID, eventDate, "booked").First(&availability)
		if result.Error == nil {
			c.JSON(http.StatusConflict, gin.H{"error": "This date is already booked"})
			return
		}
		if result.Error != gorm.ErrRecordNotFound {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to check date availability"})
			return
		}
	}

	entry.Name = strings.TrimSpace(req.Name)
	entry.Email = strings.TrimSpace(req.Email)
	entry.Mobile = strings.TrimSpace(req.Mobile)
	entry.EventDate = eventDate
	entry.EventType = strings.TrimSpace(req.EventType)
	entry.GuestCount = req.GuestCount
	entry.Status = req.Status
	entry.TotalAmount = req.TotalAmount
	entry.AdvanceAmount = req.AdvanceAmount
	entry.RemainingAmount = req.TotalAmount - req.AdvanceAmount
	entry.Notes = strings.TrimSpace(req.Notes)
	entry.FollowUpDate = followUpDate

	if err := h.DB.Save(&entry).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to update owner entry"})
		return
	}

	if entry.Status == "confirmed" {
		var availability models.HallAvailability
		result := h.DB.Where("hall_id = ? AND date = ?", entry.HallID, entry.EventDate).First(&availability)
		if result.Error == gorm.ErrRecordNotFound {
			h.DB.Create(&models.HallAvailability{HallID: entry.HallID, Date: entry.EventDate, Status: "booked"})
		} else if result.Error == nil {
			availability.Status = "booked"
			h.DB.Save(&availability)
		}
	}

	c.JSON(http.StatusOK, entry)
}
