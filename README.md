# OpenToolbox 🧰

**Your private digital toolbox – simple, secure, and 100% local.**

[![](https://img.shields.io/badge/license-GPL-blue.svg)](LICENSE) [![](https://img.shields.io/badge/status-in%20development-orange.svg)]

Welcome to OpenToolbox! This project offers a collection of simple yet useful web applications that run entirely in your browser. All data remains local on your computer—no cloud, no registration, no data collection.

Our tools are designed for everyone who values privacy, especially for **sports clubs, music schools, teachers, pupils, and students**.

## ✨ Core Features

* **100% Free & Open Source:** Freely available and transparently developed under the GPL license.
* **Privacy First:** All data is stored exclusively locally in your browser. Nothing is ever sent to a server.
* **No Registration Required:** Just open the page and get started.
* **Export Feature:** Download your data as a clean `.json` file to back it up or use it elsewhere.
* **Bring Your Own AI (BYOAI):** Use the exported data with your favorite language model (ChatGPT, Gemini, etc.) to get intelligent analyses or summaries.
* **Modern & Clean UI:** An intuitive and distraction-free user interface.

---

## 🛠️ Available Tools & Roadmap

### Currently Available:

#### 1. Plan Perfect 📅
An intuitive and flexible weekly planner. Organize your appointments with drag-and-drop, export your annual plan, and always maintain an overview.

* **Features:**
    * Weekly view with a 24-hour grid.
    * Create, move (drag & drop), and resize appointments.
    * Navigate between weeks and years.
    * Export and import the entire year's schedule as a JSON file.
    * Local storage per week in the browser.

### Planned Features:

* **Time Tracking for Plan Perfect:** Enhance the weekly planner with a time-tracking feature.
* **Table Tennis Planner:** A static tool for planning training sessions and managing league matches.
* **Music School Planner:** A tool to help music teachers create and manage student schedules.

---

## 🤖 The "Bring Your Own AI" Idea Explained

OpenToolbox is designed to give you full control over your data while allowing you to use it intelligently. Here’s how it works:

1.  **Use a Tool:** For example, organize your entire week in **Plan Perfect**.
2.  **Export Your Data:** Click on "Save year as JSON" to get a `Plan_2024.json` file.
3.  **Copy the Data & Use Your Chatbot:** Open the JSON file, copy its content, and paste it into the chatbot of your choice along with a prompt.

#### Example Prompt for the Weekly Planner:

> Hello! Here is my complete weekly schedule in JSON format. Please act as my personal assistant and give me a summary.
>
> 1.  Analyze all appointments and create a list showing how many hours per day I have scheduled for the categories "Work," "Study," and "Leisure."
> 2.  Identify all days where I have less than an hour of break time between consecutive appointments.
> 3.  Based on the data, give me three suggestions for 30-minute time slots where I could schedule a short workout.
>
> Here is the data:
> ```json
> [PASTE YOUR COPIED JSON DATA HERE]
> ```

---

## 🚀 Getting Started / Local Development

Since this is a purely static website, there is no complicated installation.

1.  Clone this repository:
    ```bash
    git clone [https://github.com/your-username/opentoolbox.git](https://github.com/your-username/opentoolbox.git)
    ```
2.  Open the `index.html` file in your browser. That's it!

## 🤝 Contributing

This project thrives on community contributions. If you have ideas for new tools or want to fix a bug, you are very welcome! It's best to first create an "Issue" on GitHub to describe your idea or the bug before submitting a pull request.

## 📝 License

This project is licensed under the **GNU General Public License (GPL)**. You can find more details in the `LICENSE` file.