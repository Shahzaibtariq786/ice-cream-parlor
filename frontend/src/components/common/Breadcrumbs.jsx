import { Link } from "react-router-dom";
import {
  ArrowLeftIcon, } from "../common/Icons";

const Breadcrumbs = ({prevPage, backPageLabel, currentPage}) => {
  return (
     <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-label-md text-muted"
            >
              <Link
                to={prevPage}
                className="inline-flex items-center gap-1 font-bold text-body hover:text-strong hover:underline"
              >
                <ArrowLeftIcon className="h-4 w-4" />
               {backPageLabel}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="truncate">{currentPage}</span>
            </nav>

  )
}

export default Breadcrumbs;