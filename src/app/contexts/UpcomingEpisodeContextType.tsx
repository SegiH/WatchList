import IUpcomingEpisode from "../interfaces/IUpcomingEpisode";

export interface UpcomingEpisodeContextType {
    getUpcomingEpisodes: () => void;
    upcomingEpisodes: IUpcomingEpisode[];
    upcomingEpisodesLoadingCheck: string;
}