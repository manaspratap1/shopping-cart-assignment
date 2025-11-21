package main

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

type createUserRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

func CreateUser(c *gin.Context) {
	var req createUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	hashed, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	u := User{
		Username:  req.Username,
		Password:  string(hashed),
		CreatedAt: time.Now(),
	}
	if err := DB.Create(&u).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "could not create user (maybe username exists)"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"id": u.ID, "username": u.Username})
}

func ListUsers(c *gin.Context) {
	var users []User
	DB.Find(&users)
	for i := range users {
		users[i].Password = ""
	}
	c.JSON(http.StatusOK, users)
}

type loginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

func Login(c *gin.Context) {
	var req loginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	var user User
	if err := DB.Where("username = ?", req.Username).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
		return
	}
	if bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)) != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
		return
	}
	token := uuid.NewString()
	user.Token = token
	if err := DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not save token"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"token": token, "user_id": user.ID})
}

// --- Items ---
type createItemRequest struct {
	Name string `json:"name" binding:"required"`
}

func CreateItem(c *gin.Context) {
	var req createItemRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	item := Item{Name: req.Name, Status: "active", CreatedAt: time.Now()}
	DB.Create(&item)
	c.JSON(http.StatusCreated, item)
}

func ListItems(c *gin.Context) {
	var items []Item
	DB.Find(&items)
	c.JSON(http.StatusOK, items)
}

// --- Carts ---
type addToCartRequest struct {
	ItemID uint `json:"item_id" binding:"required"`
}

func AddToCart(c *gin.Context) {
	var body addToCartRequest
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	userI, _ := c.Get("user")
	user := userI.(User)

	var cart Cart
	if user.CartID != nil {
		if err := DB.Preload("Items").First(&cart, *user.CartID).Error; err != nil {
			// create new cart below
			cart = Cart{UserID: user.ID, Name: "cart", Status: "open", CreatedAt: time.Now()}
			DB.Create(&cart)
			user.CartID = &cart.ID
			DB.Save(&user)
		}
	} else {
		cart = Cart{UserID: user.ID, Name: "cart", Status: "open", CreatedAt: time.Now()}
		DB.Create(&cart)
		user.CartID = &cart.ID
		DB.Save(&user)
	}

	ci := CartItem{CartID: cart.ID, ItemID: body.ItemID}
	if err := DB.Create(&ci).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not add item to cart"})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"cart_id": cart.ID, "item_added": ci})
}

func ListCarts(c *gin.Context) {
	var carts []Cart
	DB.Preload("Items").Find(&carts)
	c.JSON(http.StatusOK, carts)
}

// --- Orders ---
type createOrderRequest struct {
	CartID uint `json:"cart_id" binding:"required"`
}

func CreateOrder(c *gin.Context) {
	var req createOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	userI, _ := c.Get("user")
	user := userI.(User)

	var cart Cart
	if err := DB.Preload("Items").First(&cart, req.CartID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid cart id"})
		return
	}
	if cart.UserID != user.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "cart does not belong to user"})
		return
	}
	order := Order{CartID: cart.ID, UserID: user.ID, CreatedAt: time.Now()}
	if err := DB.Create(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not create order"})
		return
	}
	cart.Status = "ordered"
	DB.Save(&cart)
	user.CartID = nil
	DB.Save(&user)
	c.JSON(http.StatusCreated, order)
}

func ListOrders(c *gin.Context) {
	var orders []Order
	DB.Find(&orders)
	c.JSON(http.StatusOK, orders)
}
