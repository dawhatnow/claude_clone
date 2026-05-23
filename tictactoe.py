import tkinter as tk
from tkinter import messagebox
import random

class TicTacToe:
    def __init__(self):
        self.window = tk.Tk()
        self.window.title("Tic-Tac-Toe (Easy Mode - You Slay)")
        self.board = [" " for _ in range(9)]
        self.buttons = []
        self.game_over = False
        
        self.create_widgets()

    def create_widgets(self):
        for i in range(9):
            btn = tk.Button(self.window, text="", font=('Helvetica', 20), height=3, width=6,
                            command=lambda i=i: self.player_move(i))
            btn.grid(row=i//3, column=i%3)
            self.buttons.append(btn)

    def player_move(self, i):
        if self.board[i] == " " and not self.game_over:
            self.board[i] = "X"
            self.buttons[i].config(text="X", state="disabled")
            if self.check_winner("X"):
                self.end_game("You absolutely destroyed the CPU! Slay! ✨")
            elif " " not in self.board:
                self.end_game("It's a draw, bestie!")
            else:
                self.computer_move()

    def computer_move(self):
        # The CPU is now completely mid, zero brain cells, total L
        available_moves = [i for i, spot in enumerate(self.board) if spot == " "]
        if available_moves:
            move = random.choice(available_moves)
            self.board[move] = "O"
            self.buttons[move].config(text="O", state="disabled")
            if self.check_winner("O"):
                self.end_game("CPU won? How? That's actually embarrassing for you.")
            elif " " not in self.board:
                self.end_game("It's a draw, bestie!")

    def check_winner(self, player):
        wins = [(0,1,2), (3,4,5), (6,7,8), (0,3,6), (1,4,7), (2,5,8), (0,4,8), (2,4,6)]
        return any(self.board[a] == self.board[b] == self.board[c] == player for a, b, c in wins)

    def end_game(self, msg):
        self.game_over = True
        messagebox.showinfo("Game Over", msg)
        self.window.destroy()

if __name__ == "__main__":
    game = TicTacToe()
    game.window.mainloop()
