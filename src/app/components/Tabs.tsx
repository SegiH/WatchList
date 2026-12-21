"use client"

import { useRouter } from 'next/navigation';
import { useContext } from "react";

import { APIStatus, TabsContext } from "../context";

import "../page.css";
import { TabsContextType } from '../contexts/TabsContextType';

const Tabs = () => {
     const {
          activeRoute, demoMode, getPath, hideTabs, isAdding, isAdmin, isClient, isEditing, isEnabled, isError, isLoading, loggedInCheck, modalVisible, pullToRefreshEnabled, routes, setActiveRoute, setSearchTerm, visibleSections
     } = useContext(TabsContext) as TabsContextType;

     const router = useRouter();

     const tabClickHandler = (tabClicked: string) => {
          setActiveRoute(tabClicked);

          if (tabClicked === "WatchList" || tabClicked === "Items") {
               setSearchTerm("");
          }

          const path = getPath(tabClicked.replace("/", ""));

          if (tabClicked === "Admin") {
               pullToRefreshEnabled(false);
          } else {
               pullToRefreshEnabled(true);
          }

          router.push(path);
     };

     return (
          <>
               {isClient && loggedInCheck === APIStatus.Success && !isError && !hideTabs && !isLoading && !isAdding && !isEditing && activeRoute !== "" && typeof routes !== "undefined" && routes !== null && !modalVisible && (
                    <div className="tabBar zIndex">
                         {Object.keys(routes).length > 0 && Object.keys(routes)
                              .filter((routeName) => {
                                   return (
                                        (routeName === "WatchList" && loggedInCheck === APIStatus.Success)
                                        ||
                                        (routeName === "Items" && loggedInCheck === APIStatus.Success && isEnabled("/Items"))
                                        ||
                                        (routeName === "Stats" && loggedInCheck === APIStatus.Success && isEnabled("/Stats") && typeof visibleSections !== "undefined" && visibleSections !== null && visibleSections.filter((section) => { return section.label === "Stats" }).length > 0)
                                        ||
                                        (routeName === "BugLogs" && loggedInCheck === APIStatus.Success && !demoMode && isAdmin() === true && typeof visibleSections !== "undefined" && visibleSections !== null && visibleSections.filter(section => { return section.label === "BugLogs" }).length === 1)
                                        ||
                                        (routeName === "Data" && isAdmin() && typeof visibleSections !== "undefined" && visibleSections !== null && visibleSections.filter((section) => { return section.label === "Data" }).length > 0)
                                        ||
                                        (routeName === "Upcoming" && loggedInCheck === APIStatus.Success && typeof visibleSections !== "undefined" && visibleSections !== null && visibleSections.filter((section) => { return section.label === "Upcoming" }).length > 0)
                                        ||
                                        (routeName === "Admin" && isAdmin()&& typeof visibleSections !== "undefined" && visibleSections !== null && visibleSections.filter((section) => { return section.label === "Admin" }).length > 0)
                                   )
                              })
                              .map((routeName, index) => {
                                   return (
                                        <span key={index} className={`tab ${String(activeRoute) === String(routes[routeName].Name) ? "tabActive" : ""}`}>
                                             <span className={`tabItem`}>
                                                  <span className={`clickable tabIcon`} onClick={() => tabClickHandler(routes[routeName].Name)}>
                                                       {routes[routeName].Icon}
                                                  </span>

                                                  <span className="tabLabel">{typeof routes[routeName].DisplayName !== "undefined" ? routes[routeName].DisplayName : routes[routeName].Name}</span>
                                             </span>
                                        </span>
                                   );
                              })
                         }
                    </div>
               )}
          </>
     );
};

export default Tabs;