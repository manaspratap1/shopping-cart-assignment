package main

import (
	"fmt"
	"os"
	"log"

	"github.com/joho/godotenv"
)

func main() {

	if err := godotenv.Load(); err != nil {
        log.Println(".env not found, continuing with existing environment variables")
    }

	InitDB()

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	r := SetupRouter()
	fmt.Printf("server listening on :%s\n", port)
	r.Run(":" + port)
}
