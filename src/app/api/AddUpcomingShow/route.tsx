import { NextRequest } from 'next/server';
import { getDB, isLoggedIn, searchTMDBByTT, writeDB } from '../lib';
import IUpcomingEpisode from '@/app/interfaces/IUpcomingEpisode';

export async function PUT(request: NextRequest) {
    if (!isLoggedIn(request)) {
        return Response.json(["ERROR", "Error. Not signed in"]);
    }

    const searchParams = request.nextUrl.searchParams;

    const imdbTTId = searchParams.get("tmdbid");

    if (imdbTTId === null) {
        return Response.json({ "ERROR": "IMDB ID was not provided" });
    }

    const result: any = await searchTMDBByTT(imdbTTId);

    if (result === null) {
        return Response.json(["ERROR", `The IMDB ID ${imdbTTId} awas not found`]);
    }

    const db: any = await getDB();

    const upcomingEpisodesDB = db.UpcomingEpisodes || [];

    // Make sure it doesnt exist already
    const existingUpcomingEpisode = upcomingEpisodesDB.filter((upcomingEpisode: IUpcomingEpisode) => {
        return String(upcomingEpisode.UpcomingEpisodeTMDBID) === String(result["ID"])
    });

    if (existingUpcomingEpisode.length > 0) {
        return Response.json(["ERROR-ALREADY-EXISTS", `The IMDB ID ${imdbTTId} already exists and was NOT added!`]);
    }

    const highestUpcomingEpisodeID = Math.max(...upcomingEpisodesDB.map(o => o.UpcomingEpisodeID));

    const newItem = {
        "UpcomingEpisodeID": (highestUpcomingEpisodeID !== null ? highestUpcomingEpisodeID : 0) + 1,
        "UpcomingEpisodeName": result["Title"],
        "UpcomingEpisodeTMDBID": result["ID"]
    };

    upcomingEpisodesDB.push(newItem);

    writeDB(db);

    return Response.json(["OK", result]);
}