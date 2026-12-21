import { NextRequest } from 'next/server';
import { getDB, getUpcomingEpisode, writeDB, writeLog } from '../lib';
import IUpcomingEpisode, { IUpcomingEpisodeNetwork, IUpcomingEpisodeNextLastEpisode } from '@/app/interfaces/IUpcomingEpisode';
import { write } from 'node:fs';

export async function GET(request: NextRequest) {
     // This needs to be here even though this endpoint doesn't take any parameters because without this,
     // when you do 'npm run build', Next.js will compile this route as a static route which causes a bug where
     // repeated calls to this endpoint return stale data even after the DB  has been updated.
     const searchParams = request.nextUrl.searchParams;

     try {
          const db: any = await getDB();

          const upcomingEpisodes = db.UpcomingEpisodes || [];

          await Promise.all(
               upcomingEpisodes.map(async (upcoming: IUpcomingEpisode) => {
                    try {
                         const result = await getUpcomingEpisode(upcoming.UpcomingEpisodeTMDBID);
                         //if (upcoming.UpcomingEpisodeName=="Shrinking") {console.log(result)}

                         upcoming.backdrop_path = result["backdrop_path"];
                         upcoming.homepage = result["homepage"];
                         upcoming.first_air_date = result["first_air_date"];
                         upcoming.last_air_date = result["last_air_date"];

                         const lastEpisodeToAir = {
                              name: result["last_episode_to_air"].name,
                              overview: result["last_episode_to_air"].overview,
                              air_date: result["last_episode_to_air"].air_date,
                              episode_number: result["last_episode_to_air"].episode_number,
                              season_number: result["last_episode_to_air"].season_number,
                              still_path: result["last_episode_to_air"].still_path
                         }

                         upcoming.last_episode_to_air = lastEpisodeToAir;

                         const nextEpisodeToAir = {
                              name: result["next_episode_to_air"]?.name ?? "",
                              overview: result["next_episode_to_air"]?.overview ?? "",
                              air_date: result["next_episode_to_air"]?.air_date ?? "",
                              episode_number: result["next_episode_to_air"]?.episode_number ?? "",
                              season_number: result["next_episode_to_air"]?.season_number ?? "",
                              still_path: result["next_episode_to_air"]?.still_path ?? ""
                         }

                         upcoming.next_episode_to_air = nextEpisodeToAir;

                         const upcomingEpisodeNetwork: IUpcomingEpisodeNetwork = {
                              logo_path: result["networks"][0].logo_path,
                              name: result["networks"][0].name,
                              origin_country: result["networks"][0].origin_country,
                         }

                         upcoming.networks = upcomingEpisodeNetwork;
                         upcoming.number_of_episodes = result["number_of_episodes"];
                         upcoming.number_of_seasons = result["number_of_seasons"];
                         upcoming.overview = result["overview"] ?? "";
                    } catch (e) {
                         console.log(upcoming.UpcomingEpisodeName + " ran into the error" + e.message);
                    }
               })
          );

          return Response.json(["OK", upcomingEpisodes]);
     } catch (e) {
          writeLog(e)
          return Response.json(["OK", []]);
     }
}