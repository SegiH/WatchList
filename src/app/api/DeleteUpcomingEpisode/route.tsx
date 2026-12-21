import { getDB, writeLog, writeDB } from "../lib";
import { NextRequest } from 'next/server';
import IUpcomingEpisode from "@/app/interfaces/IUpcomingEpisode";

export async function PUT(request: NextRequest) {
    // This needs to be here even though this endpoint doesn't take any parameters because without this,
    // when you do 'npm run build', Next.js will compile this route as a static route which causes a bug where
    // repeated calls to this endpoint return stale data even after the DB  has been updated.
    const searchParams = request.nextUrl.searchParams;

    const tmdbId = searchParams.get("tmdbid");

    if (tmdbId === null) {
        return Response.json({ "ERROR": "TMDB ID was not provided" });
    }

    try {
        const db: any = await getDB();

        const upcomingEpisodesDB = db.UpcomingEpisodes;

        const upcomingEpisodeIdValidation = upcomingEpisodesDB.filter((currentUpcomingEpisode: IUpcomingEpisode) => {
            return String(currentUpcomingEpisode.UpcomingEpisodeTMDBID) === String(tmdbId);
        });

        if (upcomingEpisodeIdValidation.length === 0) {
            return Response.json(["ERROR", `The tmdb with ID ${tmdbId} is not a valid ID`]);
        }

        const newUpcomingEpisodes = upcomingEpisodesDB.filter((currentUpcomingEpisode: IUpcomingEpisode) => {
            return String(currentUpcomingEpisode.UpcomingEpisodeTMDBID) !== String(tmdbId);
        });

        db.UpcomingEpisodes = newUpcomingEpisodes;
    
        writeDB(db);

        return Response.json(["OK"]);
    } catch (e: any) {
        writeLog(e.message);
        return Response.json(["ERROR", e.message]);
    }
}