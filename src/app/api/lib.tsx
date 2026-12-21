import fs from "fs";
import { cookies } from 'next/headers';
import * as CryptoJS from 'crypto-js';
import { NextRequest } from 'next/server';

import IUser from "../interfaces/IUser";
import ISectionChoice from "../interfaces/ISectionChoice";
import IUserOption from "../interfaces/IUserOption";
import path from "path";
import IWatchListItem from "../interfaces/IWatchListItem";

const dbFile = "./database.json";

export const defaultSources = ['Amazon', 'Hulu', 'Movie Theatre', 'Netflix', 'Plex', 'Prime', 'Web'];

const secretKey = typeof process.env.SECRET !== "undefined" ? String(process.env.SECRET) : "";
const sessionDuration = 604800000;

const tmdb_sections = ["movie_results", "person_results", "tv_results", "tv_episode_results", "tv_season_results"];

export const metaSearch = {
     "Actors": {
          Key: "Actors",
          Label: "By Actor",
          MatchType: "Partial"
     },
     "Director": {
          Key: "Director",
          Label: "By Director",
          MatchType: "Partial"
     },
     "Genre": {
          Key: "Genre",
          Label: "By Genre",
          MatchType: "Partial"
     },
     "imdbRating": {
          Key: "imdbRating",
          Label: "By IMDB Rating",
          MatchType: "Exact"
     },
     "imdbVotes": {
          Key: "imdbVotes",
          Label: "By # of IMDB Votes",
          MatchType: "Exact"
     },
     "Language": {
          Key: "Language",
          Label: "By Language",
          MatchType: "Partial"
     },
     "Rated": {
          Key: "Rated",
          Label: "By Rating",
          MatchType: "Exact"
     },
     "Released": {
          Key: "Released",
          Label: "By Release Date",
          MatchType: "Exact"
     },
     "Runtime": {
          Key: "Runtime",
          Label: "By Runtime",
          MatchType: "Exact"
     },
     "totalSeasons": {
          Key: "totalSeasons",
          Label: "By # of Seasons",
          MatchType: "Exact"
     },
     "Writer": {
          Key: "Writer",
          Label: "By Writer",
          MatchType: "Partial"
     },
     "Year": {
          Key: "Year",
          Label: "By Year",
          MatchType: "Partial"
     }
}

export const addUser = async (request: NextRequest, isNewInstance = false) => {
     const searchParams = request.nextUrl.searchParams;

     const userName = searchParams.get("wl_username");
     const realName = searchParams.get("wl_realname");
     const password = searchParams.get("wl_password");
     const isAdmin = ((searchParams.get("wl_admin") !== "undefined" && (searchParams.get("wl_admin") === "1") || isNewInstance === true)) ? 1 : 0;

     if (userName === null) {
          return Response.json(["User Name was not provided"]);
     } else if (realName === null) {
          return Response.json(["Real name was not provided"]);
     } else if (password === null) {
          return Response.json(["Password was not provided"]);
     }
     // This action should only be performed by logged in users who are an admin when not setting up new instance
     if (!isNewInstance) {
          const isAdminResult = await isUserAdmin(request);

          if (!isAdminResult) {
               return Response.json(["ERROR", `addUser(): Access Denied`]);
          }
     }

     try {
          const db: any = await getDB();

          const usersDB = db.Users;

          const highestWatchListID = usersDB !== null && usersDB.length > 0 ? Math.max(...usersDB.map(o => o.UserID)) : null;

          usersDB.push({
               "UserID": (highestWatchListID !== null ? highestWatchListID : 0) + 1,
               "Username": encrypt(String(userName)),
               "Realname": encrypt(String(realName)),
               "Password": encrypt(String(password)),
               "Admin": isAdmin,
               "Enabled": 1
          });

          if (isNewInstance) {
               db.SetupComplete = true;
          }

          writeDB(db);

          return Response.json(["OK", usersDB.length]);
     } catch (e: any) {
          writeLog(e.message)
          return Response.json(["ERROR", e.message]);
     }
}

export const addWatchListItem = async (name: string, type: string, imdb_url: string, imdb_poster: string, year: number, genre: string, rated: string, notes: string, archived: number) => {
     try {
          const db: any = await getDB();

          const watchListItemsDB = db.WatchListItems;

          const existingWatchListItem = watchListItemsDB.filter((watchListItem: IWatchListItem) => {
               return watchListItem.IMDB_URL === imdb_url
          });

          if (existingWatchListItem.length > 0) {
               return Response.json(["ERROR-ALREADY-EXISTS", `The URL ${imdb_url} already exists with the name ${existingWatchListItem[0].WatchListItemName} and the ID ${existingWatchListItem[0].WatchListItemID}. It was NOT added!`, existingWatchListItem[0].WatchListItemID]);
          }
     } catch (e: any) {
          writeLog(e)
          return Response.json(["OK", []]);
     }

     try {
          const db: any = await getDB();

          const watchListItemsDB = db.WatchListItems;

          const sortedIds = watchListItemsDB
               .map((item: IWatchListItem) => item.WatchListItemID)
               .sort((a: IWatchListItem, b: IWatchListItem) => a.WatchListItemID - b.WatchListItemID);

          let nextWatchListItemID = 1;

          for (const id of sortedIds) {
               if (id === nextWatchListItemID) {
                    nextWatchListItemID++;
               } else if (id > nextWatchListItemID) {
                    break;
               }
          }

          // Get imdb details here and map with existing object and values
          const urlSplit = imdb_url?.split("/");

          let ttyId = "";
          let detail = null;

          if (urlSplit[2].toString().indexOf("imdb.com") !== -1 && urlSplit[3].toString() === "title") {
               ttyId = urlSplit[4].toString();

               detail = searchTMDBByTT(ttyId);
          }

          watchListItemsDB.push({
               "WatchListItemID": nextWatchListItemID,
               "WatchListItemName": name,
               "WatchListTypeID": parseInt(type, 10),
               "IMDB_URL": imdb_url,
               "IMDBId": ttyId,
               "Year": detail["Year"],
               "Genre": detail["Genre"],
               "Rated": detail["Rated"],
               "Released": detail["Released"],
               "Type": detail["Type"],
               "Plot": detail["Plot"],
               "Language": detail["Language"],
               "Country": detail["Country"],
               "IMDB_Poster": imdb_poster ?? detail["IMDB_Poster"],
               "ItemNotes": notes,
               "Archived": archived,
          });

          writeDB(db);

          return Response.json(["OK", nextWatchListItemID]); // New ID
     } catch (e: any) {
          writeLog(e.message);
          return Response.json(["ERROR", e.message]);
     }
}

export const decrypt = (cipherText: string) => {
     const bytes = CryptoJS.AES.decrypt(cipherText, secretKey)
     const plainText = bytes.toString(CryptoJS.enc.Utf8)
     return plainText
}

export const encrypt = (plainText: string) => {
     const cipherText = CryptoJS.AES.encrypt(plainText, secretKey).toString()
     return cipherText
}

export const getCurrentDate = () => {
     let formattedDate = new Date().toISOString().replace("T", " ").replace("Z", "");

     // Strip milliseconds
     formattedDate = formattedDate.slice(0, formattedDate.indexOf("."));

     return formattedDate;
}

export const getDB = () => {
     try {
          const filePath = path.join(process.cwd(), dbFile);

          const data = fs.readFileSync(filePath, 'utf8');

          return JSON.parse(data);
     } catch (e: any) {
          writeLog(e.message)
          return {};
     }
}

export const generateMetaData = async () => {
     const db: any = await getDB();

     const watchListItemsDB = db.WatchListItems;

     const yearsValues: any = [];
     const yearArrayValues: any = []; // raw unsorted values
     const ratingsValues: any = [];
     const releaseDateValues: any = [];
     const runtimeValues: any = [];
     const genreArrayValues: any = []; // raw unsorted values
     const genreValues: any = [];
     const directorValues: any = [];
     const writerArrayValues: any = [];
     const writerValues: any = [];
     const actorArrayValues: any = [];
     const actorValues: any = [];
     const languageArrayValues: any = [];
     const languageValues: any = [];
     const imdbRatingValues: any = [];
     const imdbVotesValues: any = [];
     const totalSeasonsValues: any = [];

     watchListItemsDB.map((watchListItem: IWatchListItem) => {
          try {
               // Map these fields so they can be used in a multi select

               // Show rating like TV-MA
               if (typeof watchListItem["Rated"] !== "undefined" && ratingsValues.findIndex(obj => obj.value === watchListItem["Rated"]) === -1) {
                    ratingsValues.push({ value: watchListItem["Rated"], label: watchListItem["Rated"] });
               }

               if (typeof watchListItem["Released"] !== "undefined" && releaseDateValues.findIndex(obj => obj.value === watchListItem["Released"]) === -1) {
                    releaseDateValues.push({ value: watchListItem["Released"], label: watchListItem["Released"] });
               }

               if (typeof watchListItem["Runtime"] !== "undefined" && runtimeValues.findIndex(obj => obj.value === watchListItem["Runtime"]) === -1) {
                    runtimeValues.push({ value: watchListItem["Runtime"].replace("S min", " min"), label: watchListItem["Runtime"].replace("S min", " min") });
               }

               if (typeof watchListItem["Director"] !== "undefined" && directorValues.findIndex(obj => obj.value === watchListItem["Director"]) === -1) {
                    directorValues.push({ value: watchListItem["Director"], label: watchListItem["Director"] });
               }

               if (typeof watchListItem["imdbRating"] !== "undefined" && imdbRatingValues.findIndex(obj => obj.value === watchListItem["imdbRating"]) === -1) {
                    imdbRatingValues.push({ value: watchListItem["imdbRating"], label: watchListItem["imdbRating"] });
               }

               if (typeof watchListItem["imdbVotes"] !== "undefined" && imdbVotesValues.findIndex(obj => obj.value === watchListItem["imdbVotes"]) === -1) {
                    imdbVotesValues.push({ value: watchListItem["imdbVotes"], label: watchListItem["imdbVotes"] });
               }

               if (typeof watchListItem["totalSeasons"] !== "undefined" && totalSeasonsValues.findIndex(obj => obj.value === watchListItem["totalSeasons"]) === -1) {
                    totalSeasonsValues.push({ value: watchListItem["totalSeasons"], label: watchListItem["totalSeasons"] });
               }

               // Do not map these values with value and label keys because they need to be processed
               if (typeof watchListItem["Year"] !== "undefined" && yearArrayValues.indexOf(watchListItem["Year"]) === -1) {
                    yearArrayValues.push(watchListItem["Year"]);
               }

               if (typeof watchListItem["Genre"] !== "undefined" && genreArrayValues.indexOf(watchListItem["Genre"]) === -1) {
                    genreArrayValues.push(watchListItem["Genre"]);
               }

               if (typeof watchListItem["Writer"] !== "undefined" && writerArrayValues.indexOf(watchListItem["Writer"]) === -1) {
                    writerArrayValues.push(watchListItem["Writer"]);
               }

               if (typeof watchListItem["Actors"] !== "undefined" && actorArrayValues.indexOf(watchListItem["Actors"]) === -1) {
                    actorArrayValues.push(watchListItem["Actors"]);
               }

               if (typeof watchListItem["Language"] !== "undefined" && languageArrayValues.indexOf(watchListItem["Language"]) === -1) {
                    languageArrayValues.push(watchListItem["Language"]);
               }
          } catch (e: any) {
               writeLog("error id=" + watchListItem.WatchListItemID + `${e.message}`)
          }
     });

     for (let i = 0; i < yearArrayValues.length; i++) {
          const rawVal = yearArrayValues[i];

          switch (rawVal.length) {
               case 4: // Single year show/movie
                    if (yearsValues.findIndex(obj => String(obj.value) === String(parseInt(rawVal.trim(), 10))) === -1) {
                         yearsValues.push({ value: parseInt(rawVal.trim(), 10), label: parseInt(rawVal.trim(), 10) });
                    }

                    break;
               case 5: // Ongoing show/movie
                    const intVal = parseInt(rawVal.slice(0, 4).trim());

                    if (yearsValues.findIndex(obj => String(obj.value) === String(intVal)) === -1) {
                         yearsValues.push({ value: intVal, label: intVal });
                    }

                    break;
               case 9:
                    const startYear = parseInt(rawVal.slice(0, 4).trim());
                    const endYear = parseInt(rawVal.slice(5, 9).trim());

                    for (let yearCounter = startYear; yearCounter <= endYear; yearCounter++) {
                         if (yearsValues.findIndex(obj => String(obj.value) === String(yearCounter)) === -1) {
                              yearsValues.push({ value: yearCounter, label: yearCounter });
                         }
                    }
                    break
          }
     }

     for (let i = 0; i < genreArrayValues.length; i++) {
          const genreSpl = genreArrayValues[i].split(",");

          for (let j = 0; j < genreSpl.length; j++) {
               const rawVal = String(genreSpl[j]).trim();

               if (typeof genreSpl[j] !== "undefined" && genreValues.findIndex(obj => String(obj.value) === String(rawVal)) === -1) {
                    genreValues.push({ value: rawVal, label: rawVal });
               }
          }
     }

     for (let i = 0; i < writerArrayValues.length; i++) {
          const writerSpl = writerArrayValues[i].split(",");

          for (let j = 0; j < writerSpl.length; j++) {
               const rawVal = String(writerSpl[j]).trim();

               if (typeof writerSpl[j] !== "undefined" && writerValues.findIndex(obj => String(obj.value) === String(rawVal)) === -1) {
                    writerValues.push({ value: rawVal, label: rawVal });
               }
          }
     }

     for (let i = 0; i < actorArrayValues.length; i++) {
          const actorSpl = actorArrayValues[i].split(",");

          for (let j = 0; j < actorSpl.length; j++) {
               const rawVal = String(actorSpl[j]).trim();

               if (typeof actorSpl[j] !== "undefined" && actorValues.findIndex(obj => String(obj.value) === String(rawVal)) === -1) {
                    actorValues.push({ value: rawVal, label: rawVal });
               }
          }
     }

     for (let i = 0; i < languageArrayValues.length; i++) {
          const languageSpl = languageArrayValues[i].split(",");

          for (let j = 0; j < languageSpl.length; j++) {
               const rawVal = String(languageSpl[j]).trim();

               if (typeof languageSpl[j] !== "undefined" && languageValues.findIndex(obj => String(obj.value) === String(rawVal)) === -1) {
                    languageValues.push({ value: rawVal, label: rawVal });
               }
          }
     }

     const sortedActors = actorValues.sort((a, b) => {
          return String(a.value).localeCompare(String(b.value));
     });

     const sortedDirectors = directorValues.sort((a, b) => {
          return String(a.value).localeCompare(String(b.value));
     });

     const sortedGenres = genreValues.sort((a, b) => {
          return String(a.value).localeCompare(String(b.value));
     });

     const sortedIMDBRatings = imdbRatingValues.sort((a, b) => {
          if (a.value === 'N/A') return 1; // Ensure 'N/A' goes last
          if (b.value === 'N/A') return -1; // Ensure 'N/A' goes last
          return parseFloat(a.value) - parseFloat(b.value); // Sort by numerical value
     });

     const sortedIMDBVotes = imdbVotesValues.sort((a, b) => {
          // Remove commas and convert to numbers
          const numA = parseFloat(a.value.replace(/,/g, ''));
          const numB = parseFloat(b.value.replace(/,/g, ''));

          return numA - numB; // Compare numerically
     });

     const sortedLanguages = languageValues.sort((a, b) => {
          return String(a.value).localeCompare(String(b.value));
     });

     const sortedRatings = ratingsValues.sort((a, b) => {
          return String(a.value).localeCompare(String(b.value));
     });

     const sortedReleaseDates = releaseDateValues.sort((a, b) => {
          return new Date(a.value).getTime() - new Date(b.value).getTime();
     });

     const sortedRuntimes = runtimeValues.sort((a, b) => {
          if (a.value === 'N/A') return 1; // Ensure 'N/A' goes last
          if (b.value === 'N/A') return -1; // Ensure 'N/A' goes last

          const aValue = parseInt(a.value.replace("S min", "").replace(" min", ""), 10);
          const bValue = parseInt(b.value.replace("S min", "").replace(" min", ""), 10);

          return aValue - bValue;
     });

     const totalSeasonsValuesSorted = totalSeasonsValues.sort((a, b) => {
          const numA = Number(a.value);
          const numB = Number(b.value);

          // Handle "N/A" cases explicitly
          if (isNaN(numA) && isNaN(numB)) return 0; // both N/A
          if (isNaN(numA)) return 1; // put N/A last
          if (isNaN(numB)) return -1; // put N/A last

          return numA - numB; // numeric sort
     });

     const sortedWriters = writerValues.sort((a, b) => {
          return String(a.value).localeCompare(String(b.value));
     });

     const sortedYears = yearsValues.sort((a, b) => {
          return String(a.value).localeCompare(String(b.value));
     });

     metaSearch["Actors"]["Values"] = sortedActors;
     metaSearch["Director"]["Values"] = sortedDirectors;
     metaSearch["Genre"]["Values"] = sortedGenres;
     metaSearch["imdbRating"]["Values"] = sortedIMDBRatings;
     metaSearch["imdbVotes"]["Values"] = sortedIMDBVotes;
     metaSearch["Language"]["Values"] = sortedLanguages;
     metaSearch["Rated"]["Values"] = sortedRatings;
     metaSearch["Released"]["Values"] = sortedReleaseDates;
     metaSearch["Runtime"]["Values"] = sortedRuntimes;
     metaSearch["totalSeasons"]["Values"] = totalSeasonsValuesSorted;
     metaSearch["Writer"]["Values"] = sortedWriters;
     metaSearch["Year"]["Values"] = sortedYears;

     return metaSearch;
}

// This method will try to get the IMDB poster image for a given item based on the IMDBURL but will NOT save this back to the database.
// It is up to the service calling this methods to call writeDB(). This is necessary to avoid multiple calls to writeDB which throws an error
export const getMissingArtwork = async (watchListItemID: number) => {
     /*let processIds: number[] = [];

     if (watchListItemsProcessIds !== null) {
          const parseNumberList = str => str.split(',').map(s => { if (isNaN(s = s.trim()) || s === '') throw new Error(`Invalid number: "${s}"`); return Number(s); });

          processIds = parseNumberList(watchListItemsProcessIds);
     }*/

     const db: any = await getDB();
     const watchListItemsDB = db.WatchListItems;

     const thisWLIResult = watchListItemsDB
          .filter((watchListItem: IWatchListItem) => {
               return (
                    watchListItem.IMDB_URL !== "" &&
                    (String(watchListItem.WatchListItemID) === String(watchListItemID))
               )
          });

     if (thisWLIResult.length !== 1) {
          const newResult = {
               ID: watchListItemID,
               Name: "",
               IMDB_URL: "",
               Status: "ERROR",
               Message: `${watchListItemID} did not have an exact match`
          };

          writeLog(`Error response for ${watchListItemID}. No results for this ID`);

          return newResult;
     }

     const thisWLI = thisWLIResult[0];

     const IMDB_URL = thisWLI.IMDB_URL;

     if (typeof IMDB_URL == "string" && IMDB_URL != "" && (IMDB_URL.startsWith("http://") || IMDB_URL.startsWith("https://")) && IMDB_URL.includes("imdb.com")) {
          const urlSplit = IMDB_URL.split("/");

          if (urlSplit[2].toString().indexOf("imdb.com") !== -1 && urlSplit[3].toString() === "title") {
               const id = urlSplit[4].toString();

               const result = await searchTMDBByTT(id);

               if (result !== null) {
                    return {
                         ID: watchListItemID,
                         Name: thisWLI.WatchListItemName,
                         IMDB_URL: thisWLI.IMDB_URL,
                         IMDB_Poster: result.IMDB_Poster,
                         Status: "OK"
                    };
               }
          }

          return {
               ID: watchListItemID,
               Name: thisWLI.WatchListItemName,
               IMDB_URL: thisWLI.IMDB_URL,
               Status: "ERROR",
               Message: "No results"
          };
     }
}

export const getPosterURL = (poster_path: string) => {
     return `https://image.tmdb.org/t/p/original${poster_path}`;
}

export const getTMDBAPIKey = async () => {
     const tmdbapi_key = process.env.TMDBAPIKEY;

     return tmdbapi_key;
}

export const getRecommendationsAPIKey = async () => {
     const recommendations_key = process.env.RECOMMENDATIONSAPIKEY;

     return recommendations_key;
}

export const getUpcomingEpisode = async (id: number) => {
     const tmdb_key = await getTMDBAPIKey();

     if (typeof tmdb_key === "undefined") {
          throw new Error("TMDB key is missing");
     }

     const headers = {
          Authorization: `Bearer ${tmdb_key}`
     };

     try {
          const response = await fetch(`https://api.themoviedb.org/3/tv/${id}`, { headers });
          return await response.json();
     } catch (error: any) {
          throw error;
     }
}

export const getUserID = async (req: NextRequest) => {
     const userSession = await getUserSession(req);

     if (userSession !== null && typeof userSession !== "undefined" && typeof userSession.UserID !== "undefined") {
          return userSession.UserID;
     } else {
          return null;
     }
}

export const getUserOptions = async (userID: number, isAdmin: boolean) => {
     try {
          const db: any = await getDB();

          const optionsDB = db.Options;

          const existingWatchListItemResult = optionsDB.filter((option: IUserOption) => {
               return option.UserID === userID;
          });

          if (existingWatchListItemResult.length !== 1) {
               if (existingWatchListItemResult.length !== 0) {// Should never happen. Means theres more than 1 result
                    writeLog("Fatal error! more than 1 option for this user id");
                    return Response.json(["ERROR", "Fatal error! more than 1 option for this user id"]);
               }

               const visibleSectionsDB = db.VisibleSections;

               const filteredVisibleSections = visibleSectionsDB.filter((visibleSection: ISectionChoice) => {
                    return (visibleSection.label !== "Admin");
               });

               const filteredVisibleSectionsJSON = JSON.stringify(filteredVisibleSections);

               const highestOptionID = Math.max(...optionsDB.map(o => o.OptionID));

               const newOptions = {
                    "OptionID": highestOptionID + 1,
                    "UserID": userID,
                    "ArchivedVisible": 0,
                    "AutoAdd": 1,
                    "DarkMode": 1,
                    "HideTabs": 0,
                    "SearchCount": 5,
                    "StillWatching": 0,
                    "ShowMissingArtwork": 0,
                    "SourceFilter": -1,
                    "TypeFilter": -1,
                    "WatchListSortColumn": "Name",
                    "WatchListSortDirection": "ASC",
                    "VisibleSections": filteredVisibleSectionsJSON
               };

               optionsDB.push(newOptions);

               writeDB(db);

               return newOptions;
          } else {
               return existingWatchListItemResult[0];
          }
     } catch (e: any) {
          writeLog(e)
          return null;
     }
}

export const getUserSession = async (req: NextRequest) => {
     const cookiesVal = await cookies();
     const userData = cookiesVal.get('userData');

     if (typeof userData === "undefined") {
          return null;
     } else {
          const userObj = JSON.parse(userData.value);
          return userObj;
     }
}

export const isLoggedIn = async (req: NextRequest) => {
     const userSession = await getUserSession(req);

     if (typeof userSession === "undefined") {
          return false;
     } else {
          return true;
     }
}

export const isUserAdmin = async (req: NextRequest) => {
     const userSession = await getUserSession(req);

     if (typeof userSession === "undefined" || (typeof userSession !== "undefined" && userSession.Admin !== 1)) {
          return false;
     } else {
          return true;
     }
}

export const login = async (username: string, password: string) => {
     try {
          const db: any = await getDB();

          const results = db.Users;

          // Since the encryption is done in the API, we have to get the username and password and decrypt it in this endpoint
          const currentUser = results.filter((currentUser: IUser) => {
               return username === decrypt(currentUser.Username) && password === decrypt(currentUser.Password)
          });

          if (currentUser.length !== 1) {
               return Response.json(["ERROR", "Invalid username or password"]);
          }

          if (currentUser[0].Enabled !== 1) {
               return Response.json(["ERROR", "This user account is not enabled"]);
          }

          return loginSuccessfullActions(currentUser);

     } catch (err: any) {
          if (err instanceof Error) {
               return Response.json(["ERROR", `The error ${err.message} occurred logging in`]);
          }
     }
}

const loginSuccessfullActions = async (currentUser: IUser) => {
     try {
          const userOptions = await getUserOptions(currentUser[0].UserID, currentUser[0].Admin);

          const userData = {
               UserID: currentUser[0].UserID,
               Username: decrypt(currentUser[0].Username),
               Realname: decrypt(currentUser[0].Realname),
               Admin: currentUser[0].Admin,
               Options: userOptions
          }

          const expires = new Date(Date.now() + sessionDuration);

          const currentCookies = await cookies();

          currentCookies.set('userData', JSON.stringify(userData), { expires: expires });

          return Response.json(["OK", userData]);
     } catch (e: any) {
          return Response.json(["ERROR", `An error occurred getting the options with the error ${e.message}`]);
     }
}

const mapDetailsFields = (details) => {
     const mappedResult = {
          "ID": details["id"],
          "Title": details["original_name"] || details["title"],
          "IMDBId": details["IMDBId"],
          "Year": typeof details["release_date"] !== "undefined" ? details["release_date"].split("-")[0] : "",
          "Released": details["release_date"],
          "Type": details["media_type"],
          "Genre": details["genre_ids"],
          "Plot": details["overview"],
          "Language": details["original_language"],
          "Country": details["origin_country"],
          "IMDB_Poster": getPosterURL(details["poster_path"])
     }

     return mappedResult;
}

export const searchTMDB = async (query: string) => {
     const tmdb_key = await getTMDBAPIKey();

     if (typeof tmdb_key === "undefined") {
          throw new Error("TMDB key is missing");
     }

     const headers = {
          Authorization: `Bearer ${tmdb_key}`
     };

     try {
          const response = await fetch(`https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(query)}`, { headers });
          return await response.json();
     } catch (error: any) {
          throw error;
     }
}

export const searchTMDBByTT = async (tt: string) => {
     const tmdb_key = await getTMDBAPIKey();

     if (typeof tmdb_key === "undefined") {
          throw new Error("TMDB key is missing");
     }

     const headers = {
          Authorization: `Bearer ${tmdb_key}`
     };

     try {
          const response = await fetch(`https://api.themoviedb.org/3/find/${tt}?external_source=imdb_id`, { headers });
          const json = await response.json();

          let returnVal = null;

          // tt id should be unique and found in only 1 section
          Object.keys(tmdb_sections).map((tmdb_section) => {
               if (typeof json[tmdb_sections[tmdb_section]] !== "undefined" && json[tmdb_sections[tmdb_section]].length > 0) {
                    returnVal = json[tmdb_sections[tmdb_section]][0];
               }
          });

          if (typeof returnVal !== "undefined" && returnVal !== null) {
               returnVal = mapDetailsFields(returnVal);
               returnVal["IMDBId"] = tt;
          }

          writeLog(JSON.stringify(returnVal));

          return returnVal;
     } catch (error: any) {
          throw error;
     }
}

export const matchMetadata = (watchListItem: IWatchListItem, metaDataFilters) => {
     let metadataMatch: boolean = false;
     let matchCount = 0;

     if (metaDataFilters !== null) {
          Object.keys(metaDataFilters).forEach((metaDataKey, index) => {
               for (let i = 0; i < metaDataFilters[metaDataKey].length; i++) {
                    if (
                         (metaSearch[metaDataKey]["MatchType"] === "Partial" && watchListItem[metaDataKey].includes(metaDataFilters[metaDataKey][i]["value"]))
                         ||
                         (metaSearch[metaDataKey]["MatchType"] === "Exact" && watchListItem[metaDataKey] === metaDataFilters[metaDataKey][i]["value"])
                    ) {
                         matchCount++;
                    }
               }
          });

          if (matchCount === Object.keys(metaDataFilters).length) {
               metadataMatch = true;
          }
     }

     return metadataMatch;
}

export const writeLog = async (message, noDate = false) => { // No Date says don't write the date to allow for more flexibility to write multiple logs at once and have each line have its own date time stamp
     const now = new Date();
     let formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ` +
          `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

     if (noDate !== true) {
          message = formattedDate + " " + message
     }

     fs.appendFile('watchlist.log', message + '\n', (err) => {
          if (err) {
               console.error('Error appending to log file:', err);
          }
     });
}

export const validateSettings = async () => {
     if (!fs.existsSync(dbFile)) {
          return `Database file is missing`;
     }

     // Validate .env properties that are required
     if (process.env.SECRET === null || process.env.SECRET === "") {
          return `ENV error: Secret property is missing or not set`;
     }

     return "";
}

export const writeDB = (newDB) => {
     try {
          fs.writeFileSync(dbFile, JSON.stringify(newDB));
     } catch (e: any) {
          writeLog(`The error ${e.message} occurred while saving the DB`);
     }
}
