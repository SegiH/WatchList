"use client";

import React, { useContext, useState } from "react";

import "../../page.css";
import "./page.css";

import { UpcomingEpisodeContextType } from "../../contexts/UpcomingEpisodeContextType";
import { APIStatus, UpcomingEpisodeContext } from "../../context";
import { useRouter } from "next/navigation";

import { Button, IconButton, Tooltip} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";

export default function ManageShows() {
    const {
        getUpcomingEpisodes,
        upcomingEpisodes,
        upcomingEpisodesLoadingCheck
    } = useContext(UpcomingEpisodeContext) as UpcomingEpisodeContextType;

    const [manageOpen, setManageOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedShow, setSelectedShow] = useState<any>(null);
    const [deleting, setDeleting] = useState(false);

    const router = useRouter();

    const formatDate = (date: string | null | undefined) => {
        if (!date) return "TBA";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
        });
    };

    const addUpcomingShow = async () => {
        const imdbTTId = prompt("Please enter the IMDB TT ID", "");

        if (imdbTTId === null) {
            return;
        }

        if (!/^tt\d{7,}$/.test(imdbTTId)) {
            alert("Please enter an IMDB TT ID");
            return;
        }

        const addUpcomingShowResponse = await fetch(`/api/AddUpcomingShow?tmdbid=${imdbTTId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            }
        });

        const addUpcomingShowResult = await addUpcomingShowResponse.json();

        if (addUpcomingShowResult[0] !== "OK") {
            alert(addUpcomingShowResult[1]);
            return;
        }

        getUpcomingEpisodes();
    };

    const deleteUpcomingShow = async (tmdbID: string) => {
        const result = confirm("Are you sure that you want to delete this show?")

        if (!result) {
            return;
        }

        try {
            const response = await fetch(`/api/DeleteUpcomingEpisode?tmdbid=${tmdbID}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    UpcomingEpisodeTMDBID: tmdbID
                })
            });

            if (!response.ok) {
                throw new Error("Failed to delete show.");
            }

            getUpcomingEpisodes();
        } catch (error) {
            console.error("Error deleting upcoming show:", error);

            alert("Unable to delete this show. Please try again.");
        } finally {
            setDeleting(false);
        }
    };

    const onClose = () => {
        router.push("/Upcoming");
    }

    if (upcomingEpisodesLoadingCheck !== APIStatus.Success) {
        return <></>;
    }

    return (
        <div className="wl-modal" onClick={onClose}>
            <div className="wl-modal-content wl-fade-in manage-shows-modal" onClick={(e) => e.stopPropagation()}>
                {/* HEADER */}
                <div className="upcoming-episodes-header">
                    <div>
                        <h2>Manage Shows</h2>

                        <span>
                            {upcomingEpisodes.length} Shows
                        </span>
                    </div>

                    <div className="manage-shows-actions">
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<AddIcon />}
                            onClick={addUpcomingShow}
                        >
                            Add Show
                        </Button>

                        <IconButton
                            onClick={onClose}
                            aria-label="Close"
                            style={{ color: "#fff" }}
                        >
                            <CloseIcon />
                        </IconButton>
                    </div>
                </div>

                {/* SHOW LIST */}
                <div className="manage-shows-scroll">
                    {upcomingEpisodes.length === 0 ? (
                        <div className="upcoming-episodes-empty">
                            No shows available.
                        </div>
                    ) : (
                        upcomingEpisodes.sort((a, b) => a.UpcomingEpisodeName.localeCompare(b.UpcomingEpisodeName)).map((show: any, index: number) => (
                            <div className="episode-show-card-modal" key={show.UpcomingEpisodeTMDBID || index}>
                                <div className="manage-shows-backdrop-modal">
                                    {show.backdrop_path && (
                                        <img
                                            src={`https://image.tmdb.org/t/p/w780${show.backdrop_path}`}
                                            alt={show.UpcomingEpisodeName}
                                        />
                                    )}

                                    <div className="episode-show-backdrop-overlay-modal" />

                                    <div className="episode-show-backdrop-content-modal">
                                        <h3>{show.UpcomingEpisodeName}</h3>

                                        {show.overview && (
                                            <p className="episode-show-overview-modal">
                                                {show.overview}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="episode-show-info-modal">
                                    <div className="episode-show-footer-modal">
                                        <span>
                                            First aired: {formatDate(show.first_air_date)}
                                        </span>

                                        <span>
                                            TMDB: {show.UpcomingEpisodeTMDBID}
                                        </span>
                                    </div>

                                    <div className="manage-show-delete">
                                        <Tooltip title="Delete show">
                                            <IconButton
                                                color="error"
                                                onClick={() => deleteUpcomingShow(show.UpcomingEpisodeTMDBID)}
                                                aria-label="Delete show"
                                            >
                                                <DeleteOutlineIcon />
                                            </IconButton>

                                        </Tooltip>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}