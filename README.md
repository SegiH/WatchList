# WatchList

WatchList is a multi-user application that lets you keep track of the movies and TV shows you watch. It uses a small JSON database to store your viewing history, including your logged movies and TV shows.

## Features
With WatchList, you can:

    1. Track your viewing history: Record how many times you've watched a movie or TV show, where you watched it, and when you watched it.
    2. Rate movies and TV shows: Keep track of your ratings and opinions.
    3. Get recommendations: Discover recommendations based on the movie or TV show you're currently viewing.
    4. View statistics: WatchList generates statistics and charts based on your viewing history, helping you discover trends and identify your favorite movies and TV shows.
    5. Track upcoming episodes: Add your favorite TV shows to your Upcoming Episodes list to keep track of their upcoming episodes and release dates.

## Installation

For complete installation instructions, configuration details, and additional information, see INSTALL.md.

## Adding Movies and TV Shows

WatchList supports two ways to add movies and TV shows:
1. Manual Entry: You can manually add a movie or TV show by entering its information directly into WatchList. This method does not require an API key.

2. IMDb Search: WatchList also supports adding movies and TV shows using IMDb information. This requires a free TMDB API key.

    There are two ways to find and add a movie or TV show using IMDb:

    a. Search by Name: Search for a movie or TV show by entering its title. WatchList will search IMDb and let you select the item you want to add.
    
    b. Search by IMDb TT ID: Enter the IMDb TT ID directly to find the movie or TV show you want to add.

The IMDb TT ID can be found at the beginning of an IMDb URL.

For example, in the following IMDb URL:

https://www.imdb.com/title/tt0133093/

The IMDb TT ID is:

tt0133093

See INSTALL.md for instructions on obtaining and configuring a free TMDB API key.
Upcoming Episodes

## Upcoming Episodes

WatchList also lets you keep track of upcoming episodes of your favorite TV shows.

Simply add a show to your Upcoming Episodes list using its IMDb TT ID. WatchList can then help you keep track of upcoming episodes and their release dates.

## Image Caching

WatchList uses caching to store movie and TV show images locally in your browser. This means images don't need to be downloaded again every time you use the application, reducing unnecessary downloads and improving performance.

Images may need to be downloaded again if your browser cache is cleared.
Data Storage

## Progressive Web App (PWA)

WatchList can be run as a web application. If you're using Google Chrome or Microsoft Edge, you can also install it as a Progressive Web App (PWA).

A PWA allows WatchList to run on your desktop or mobile device and provides an experience similar to a native application.

See INSTALL.md for installation instructions.
Docker Support

WatchList also supports Docker for easy deployment and setup.

See INSTALL.md for more information.

### Demo Mode

You can try WatchList in demo mode without having to configure or install a database.

Please note: Adding and saving records is disabled in demo mode.
Running Demo Mode

    Check out the project code and navigate to the root directory in a command prompt or terminal.
    Install the dependencies:
    bash

    npm install

    Build the application:
    bash

    npm run build

    Start WatchList:
    bash

    npm run start

    Open your browser and navigate to:

    http://localhost:3000
    Log in using the following credentials:
        Username: demo
        Password: demo

Demo Mode Limitations

The following features are disabled in demo mode:

    Adding or saving records.
    Admin console.
    Data page.
    IMDb search.

# Screenshots
### Main WatchList
![WatchList](https://github.com/SegiH/WatchList-NextJS/blob/main/screenshots/WatchList.png?raw=true)

### View a WatchList record
![View a WatchList](https://github.com/SegiH/WatchList-NextJS/blob/main/screenshots/WatchList-ViewItem.png?raw=true)

### Edit a WatchList record
![WatchList Edit](https://github.com/SegiH/WatchList-NextJS/blob/main/screenshots/WatchList-EditItem.png?raw=true)

### Add a WatchList record
![WatchList Add](https://github.com/SegiH/WatchList-NextJS/blob/main/screenshots/WatchList-AddItem.png?raw=true)

### WatchList Stats Summary
![WatchList Stats Summary](https://github.com/SegiH/WatchList/blob/main/screenshots/StatsSummary.png?raw=true)

### WatchList Stats Total Watched Charts
![WatchList Stats Total Movies Watched](https://github.com/SegiH/WatchList/blob/main/screenshots/TotalCharts.png?raw=true)

### Options
![Search](https://github.com/SegiH/WatchList-NextJS/blob/main/screenshots/Options.png?raw=true)

### Search
![Search](https://github.com/SegiH/WatchList-NextJS/blob/main/screenshots/Search.png?raw=true)

### Admin Console - Manage Users
![Admin - Manage Users](https://github.com/SegiH/WatchList-NextJS/blob/main/screenshots/Admin-ManageUsers.png?raw=true)

### Admin Console - Manage Sources
![Admin - Manage Sources](https://github.com/SegiH/WatchList-NextJS/blob/main/screenshots/Admin-ManageSources.png?raw=true)

### Admin Console - Manage Types
![Admin - Manage Types](https://github.com/SegiH/WatchList-NextJS/blob/main/screenshots/Admin-ManageTypes.png?raw=t