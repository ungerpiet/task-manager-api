package main

import (
	"context"
	"go-task-api/internal/database"
	"go-task-api/internal/handler"
	"go-task-api/internal/repository"
	"time"

	"github.com/gin-gonic/gin"
)

func main() {

	pool := database.ConnectDB()
	defer pool.Close()

	r := gin.Default()

	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		// Preflight-Anfragen direkt beantworten
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	r.Static("/web", "./web")
	r.StaticFile("/", "./web/index.html")

	repo := repository.NewTaskRepository(pool)
	handler := handler.NewTaskHandler(repo)

	r.GET("/tasks", handler.GetTasks)
	r.POST("/tasks", handler.CreateTask)

	r.GET("/tasks/:id", handler.GetTaskByID)
	r.PUT("/tasks/:id", handler.UpdateTask)
	r.DELETE("/tasks/:id", handler.DeleteTask)

	r.GET("/health", func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
		defer cancel()

		if err := pool.Ping(ctx); err != nil {
			c.JSON(503, gin.H{"status": "unavailable", "error": "database unreachable"})
			return
		}
		c.JSON(200, gin.H{"status": "ok"})
	})
	r.Run(":8080") // Startet Server auf localhost:8080
}
