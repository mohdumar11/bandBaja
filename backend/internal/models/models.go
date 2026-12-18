package models

import (
	"time"

	"gorm.io/gorm"
)

type MarriageHall struct {
	ID            uint           `gorm:"primaryKey" json:"id"`
	Name          string         `gorm:"size:200;not null" json:"name"`
	Place         string         `gorm:"size:200;not null" json:"place"`
	City          string         `gorm:"size:100;not null" json:"city"`
	Image         *string        `gorm:"type:text" json:"image"`
	Rating        *float64       `json:"rating"`
	ReviewCount   *int           `json:"reviewCount"`
	Capacity      *int           `json:"capacity"`
	StartingPrice *int           `json:"startingPrice"`
	Gallery       []string       `gorm:"serializer:json" json:"gallery,omitempty"`
	Description   string         `gorm:"type:text" json:"description"`
	CreatedAt     time.Time      `json:"createdAt"`
	UpdatedAt     time.Time      `json:"updatedAt"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}

type Owner struct {
	ID     uint         `gorm:"primaryKey" json:"id"`
	Name   string       `gorm:"size:200;not null" json:"name"`
	Phone  string       `gorm:"size:20;uniqueIndex;not null" json:"phone"`
	HallID uint         `gorm:"not null;uniqueIndex" json:"hallId"`
	Hall   MarriageHall `gorm:"constraint:OnDelete:CASCADE" json:"-"`
}

type HallAvailability struct {
	ID     uint      `gorm:"primaryKey" json:"id"`
	HallID uint      `gorm:"not null;uniqueIndex:idx_hall_date" json:"hallId"`
	Date   time.Time `gorm:"type:date;not null;uniqueIndex:idx_hall_date" json:"date"`
	Status string    `gorm:"size:20;not null;check:status IN ('available','booked')" json:"status"`
}

type HallEnquiry struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	HallID    uint      `gorm:"not null;index" json:"hallId"`
	Name      string    `gorm:"size:200;not null" json:"name"`
	Email     string    `gorm:"size:320;not null" json:"email"`
	Mobile    string    `gorm:"size:20;not null" json:"mobile"`
	Date      time.Time `gorm:"type:date;not null" json:"date"`
	Status    string    `gorm:"size:20;not null;default:pending" json:"status"`
	CreatedAt time.Time `json:"createdAt"`
}

type HallOwnerEntry struct {
	ID              uint       `gorm:"primaryKey" json:"id"`
	HallID          uint       `gorm:"not null;index" json:"hallId"`
	Name            string     `gorm:"size:200;not null" json:"name"`
	Email           string     `gorm:"size:320" json:"email"`
	Mobile          string     `gorm:"size:20;not null" json:"mobile"`
	EventDate       time.Time  `gorm:"type:date;not null" json:"eventDate"`
	EventType       string     `gorm:"size:100" json:"eventType"`
	GuestCount      int        `gorm:"default:0" json:"guestCount"`
	Status          string     `gorm:"size:20;not null;check:status IN ('enquiry','prebooked','confirmed','cancelled')" json:"status"`
	TotalAmount     int64      `gorm:"default:0" json:"totalAmount"`
	AdvanceAmount   int64      `gorm:"default:0" json:"advanceAmount"`
	RemainingAmount int64      `gorm:"default:0" json:"remainingAmount"`
	Notes           string     `gorm:"type:text" json:"notes"`
	FollowUpDate    *time.Time `gorm:"type:date" json:"followUpDate"`
	CreatedAt       time.Time  `json:"createdAt"`
	UpdatedAt       time.Time  `json:"updatedAt"`
}
