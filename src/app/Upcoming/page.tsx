"use client"

import React, { useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import "../page.css";
import "./page.css";
//import ManageShows from "./Manage/page";
import { UpcomingEpisodeContextType } from "../contexts/UpcomingEpisodeContextType";
import { APIStatus, UpcomingEpisodeContext } from "../context";
import { Button } from "@mui/material";

export default function UpcomingEpisodes() {
    const {
        upcomingEpisodes, upcomingEpisodesLoadingCheck
    } = useContext(UpcomingEpisodeContext) as UpcomingEpisodeContextType

    const router = useRouter();

    const formatDate = (date) => {
        if (!date) return "TBA";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
        });
    };

    const manageUpcomingEpisodes = () => {
        router.push("/Upcoming/Manage");
    }

    if (upcomingEpisodesLoadingCheck != APIStatus.Success) {
        return <></>
    }

    return (
        <>
            <div className="upcoming-episodes topMarginContent">
                <div className="upcoming-episodes-content">
                    {/* Header */}
                    <div className="upcoming-episodes-header">
                        <h2>Upcoming Episodes</h2>
                        <span>{upcomingEpisodes.length} Shows</span>

                        <Button className="ManageUpcomingEpisodes" variant="contained" color="primary" onClick={() => manageUpcomingEpisodes()}>Manage</Button>
                    </div>

                    {upcomingEpisodes.length === 0 ? (
                        <div className="upcoming-episodes-empty">
                            No upcoming episodes found.
                        </div>
                    ) : (
                        upcomingEpisodes.sort((a, b) => a.UpcomingEpisodeName.localeCompare(b.UpcomingEpisodeName)).map((show, index) => {
                            const next = show.next_episode_to_air;
                            const last = show.last_episode_to_air;

                            return (
                                <div
                                    className="episode-show-card"
                                    key={show.UpcomingEpisodeTMDBID || index}
                                >

                                    {/* Show Backdrop */}
                                    <div className="episode-show-backdrop">

                                        {show.backdrop_path && (
                                            <img
                                                src={`https://image.tmdb.org/t/p/w780${show.backdrop_path}`}
                                                alt={show.UpcomingEpisodeName}
                                            />
                                        )}

                                        <div className="episode-show-backdrop-overlay" />

                                        {/* Show Title and Overview */}
                                        <div className="episode-show-backdrop-content">

                                            <h3>{show.UpcomingEpisodeName}</h3>

                                            {show.overview && (
                                                <p className="episode-show-overview">
                                                    {show.overview}
                                                </p>
                                            )}

                                            <div className="episode-show-stats">
                                                <span>
                                                    {show.number_of_seasons ?? 0} Seasons
                                                </span>

                                                <span>·</span>

                                                <span>
                                                    {show.number_of_episodes ?? 0} Episodes
                                                </span>
                                            </div>

                                        </div>

                                        {/* View Show */}
                                        {show.homepage && (
                                            <a
                                                href={show.homepage}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="episode-show-link"
                                            >
                                                View Show ↗
                                            </a>
                                        )}

                                    </div>

                                    {/* Episode Information */}
                                    <div className="episode-show-info">

                                        {/* Next Episode */}
                                        {next && (
                                            <div className="next-episode">

                                                <div className="next-episode-header">

                                                    <div className="next-episode-meta">
                                                        <span className="next-episode-badge">
                                                            Next Episode
                                                        </span>

                                                        <span className="next-episode-date">
                                                            {formatDate(next.air_date)}
                                                        </span>
                                                    </div>

                                                    {/* Network */}
                                                    {show.networks && (
                                                        <div className="episode-show-network">

                                                            {show.networks.logo_path && (
                                                                <img
                                                                    src={`https://image.tmdb.org/t/p/w92${show.networks.logo_path}`}
                                                                    alt={`${show.networks.name || "Network"} logo`}
                                                                />
                                                            )}

                                                            <div className="episode-show-network-details">
                                                                {show.networks.name && (
                                                                    <span className="network-name">
                                                                        {show.networks.name}
                                                                    </span>
                                                                )}

                                                                {show.networks.origin_country && (
                                                                    <span className="network-country">
                                                                        {show.networks.origin_country}
                                                                    </span>
                                                                )}
                                                            </div>

                                                        </div>
                                                    )}

                                                </div>

                                                <div className="next-episode-title">
                                                    {next.name}

                                                    {next.season_number != null &&
                                                        next.episode_number != null && (
                                                            <span>
                                                                S{String(next.season_number).padStart(2, "0")}
                                                                E{String(next.episode_number).padStart(2, "0")}
                                                            </span>
                                                        )}
                                                </div>

                                                {next.overview && (
                                                    <p className="next-episode-overview">
                                                        {next.overview}
                                                    </p>
                                                )}

                                            </div>
                                        )}

                                        {/* Last Episode */}
                                        {last && (
                                            <div className="last-episode">

                                                <div className="last-episode-header">

                                                    <div className="last-episode-meta">
                                                        <span className="last-episode-badge">
                                                            Last Episode
                                                        </span>

                                                        <span className="last-episode-date">
                                                            {formatDate(last.air_date)}
                                                        </span>
                                                    </div>

                                                </div>

                                                <div className="last-episode-title">
                                                    {last.name}

                                                    {last.season_number != null &&
                                                        last.episode_number != null && (
                                                            <span>
                                                                S{String(last.season_number).padStart(2, "0")}
                                                                E{String(last.episode_number).padStart(2, "0")}
                                                            </span>
                                                        )}
                                                </div>

                                                {last.overview && (
                                                    <p className="last-episode-overview">
                                                        {last.overview}
                                                    </p>
                                                )}

                                            </div>
                                        )}

                                        {/* Footer */}
                                        <div className="episode-show-footer">

                                            <span>
                                                First aired: {formatDate(show.first_air_date)}
                                            </span>

                                            <span>
                                                TMDB: {show.UpcomingEpisodeTMDBID}
                                            </span>

                                        </div>

                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </>
    );
}