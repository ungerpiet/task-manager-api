package database

import (
	"context"
	"fmt"
	"os"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

func ConnectDB() *pgxpool.Pool {

	dbURL, exists := os.LookupEnv("DATABASE_URL")
	if !exists {
		var user, password, local, port, dbname = "user", "admin", "localhost", "5432", "postgres"
		dbURL = fmt.Sprintf("postgresql://%s:%s@%s:%s/%s", user, password, local, port, dbname)
	}

	var pool *pgxpool.Pool
	var err error

	for i := 1; i <= 10; i++ {
		pool, err = pgxpool.New(context.Background(), dbURL)
		if err == nil {
			err = pool.Ping(context.Background())
		}
		if err == nil {
			break
		}
		pool.Close()
		fmt.Printf("Waiting for database (attempt %d/10)...\n", i)
		time.Sleep(2 * time.Second)
	}
	if err != nil {
		fmt.Fprintf(os.Stderr, "Unable to connect to database: %v\n", err)
		os.Exit(1)
	}

	query := `
	create table if not exists tasks (
			id serial primary key,
			title text not null,
			description text,
			completed boolean default false,
			created_at TIMESTAMPTZ default NOW()
	);`
	_, err = pool.Exec(context.Background(), query)
	if err != nil {
		fmt.Fprintf(os.Stderr, "Unable to create table: %v\n", err)
		os.Exit(1)
	}

	println("Database connection and table check successful!")
	return pool
}
