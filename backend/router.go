package main

import (
	"github.com/gin-gonic/gin"
	"github.com/gin-contrib/cors"
	"time"
)

func SetupRouter() *gin.Engine {
	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000"}, // frontend origin
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization", "X-Auth-Token"},
		ExposeHeaders:    []string{"Content-Length", "X-Auth-Token"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	r.POST("/users", CreateUser)
	r.GET("/users", ListUsers)
	r.POST("/users/login", Login)

	r.POST("/items", CreateItem)
	r.GET("/items", ListItems)

	auth := r.Group("/", AuthMiddleware())
	{
		auth.POST("/carts", AddToCart)
		auth.GET("/carts", ListCarts)
		auth.POST("/orders", CreateOrder)
		auth.GET("/orders", ListOrders)
	}

	return r
}
