export interface IUpcomingEpisodeNextLastEpisode {
    name: string, // episode name
    overview: string, // episode description
    air_date: string,
    episode_number: number,
    season_number: number,
    still_path: string // Episode image
}

export interface IUpcomingEpisodeNetwork {
    logo_path: string, // Network logo
    name: string,
    origin_country: string
}

export default interface IUpcomingEpisode {
    UpcomingEpisodeID: number,
    UpcomingEpisodeName: string,
    UpcomingEpisodeTMDBID: number,
    backdrop_path: string, // Image
    homepage: string,
    first_air_date: string,
    last_air_date: string, // most recently aired episode
    last_episode_to_air: IUpcomingEpisodeNextLastEpisode,
    next_episode_to_air: IUpcomingEpisodeNextLastEpisode,
    networks: IUpcomingEpisodeNetwork,
    number_of_episodes: number,
    number_of_seasons: number,
    overview: string,
}